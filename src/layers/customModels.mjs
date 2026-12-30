// Custom Model Router: injects custom LLM models into fetchAvailableModels and translates
// Cloud Code / Gemini requests & SSE streams to OpenAI-compatible, Ollama, and Anthropic APIs.
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { atomicWrite } from '../util/fs.mjs'
import { ROOT } from '../util/paths.mjs'

const accountCooldowns = new Map()
let accountRrIdx = 0

export function saveCustomModels(cfg, next) {
  const enabled = next?.enabled !== false
  const rawList = Array.isArray(next?.models) ? next.models : []
  const rawAccounts = Array.isArray(next?.accounts)
    ? next.accounts
    : (Array.isArray(cfg?.customModels?.accounts) ? cfg.customModels.accounts : [])
  const accounts = rawAccounts
    .filter((a) => a && typeof a.apiKey === 'string' && a.apiKey.trim())
    .map((a, idx) => ({
      id: String(a.id || `acc-${idx + 1}`).trim(),
      name: String(a.name || `Account ${idx + 1}`).trim(),
      provider: String(a.provider || 'openai').trim().toLowerCase(),
      baseUrl: String(a.baseUrl || '').trim(),
      apiKey: String(a.apiKey || '').trim(),
      ...(a.refreshToken ? { refreshToken: String(a.refreshToken).trim() } : {}),
      ...(a.email ? { email: String(a.email).trim() } : {}),
      enabled: a.enabled !== false,
    }))
  const models = rawList
    .filter((m) => m && typeof m.id === 'string' && m.id.trim())
    .map((m) => ({
      id: m.id.trim(),
      displayName: String(m.displayName || m.id).trim(),
      provider: String(m.provider || 'openai').trim().toLowerCase(),
      baseUrl: String(m.baseUrl || '').trim(),
      apiKey: String(m.apiKey || '').trim(),
      model: String(m.model || m.id).trim(),
      ...(Array.isArray(m.accountIds) && m.accountIds.length ? { accountIds: m.accountIds.map((x) => String(x).trim()).filter(Boolean) } : {}),
      ...(m.slot ? { slot: String(m.slot).trim() } : {}),
    }))
  const rawActive = next?.activeAccountId !== undefined
    ? next.activeAccountId
    : cfg?.customModels?.activeAccountId
  const requestedPin = rawActive == null ? '' : String(rawActive).trim()
  const activeAccountId = requestedPin && requestedPin !== 'auto' && accounts.some((a) => a.id === requestedPin)
    ? requestedPin
    : 'auto'

  const rawMap = next?.modelAccountMap !== undefined
    ? next.modelAccountMap
    : cfg?.customModels?.modelAccountMap
  const accountIds = new Set(accounts.map((a) => a.id))
  const modelAccountMap = {}
  if (rawMap && typeof rawMap === 'object' && !Array.isArray(rawMap)) {
    for (const [k, v] of Object.entries(rawMap)) {
      const key = String(k || '').trim().toLowerCase()
      const accId = String(v || '').trim()
      if (key && accId && accId !== 'auto' && accountIds.has(accId)) {
        modelAccountMap[key] = accId
      }
    }
  }

  cfg.customModels = { enabled, activeAccountId, modelAccountMap, accounts, models }
  const cfgPath = cfg?.configPath || join(ROOT, 'agarmor.config.json')
  try {
    const cur = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {}
    cur.customModels = cfg.customModels
    atomicWrite(cfgPath, JSON.stringify(cur, null, 2) + '\n')
  } catch {}
  return cfg.customModels
}

export function getCustomAccounts(cfg) {
  const cm = cfg?.customModels
  const list = Array.isArray(cm?.accounts) ? cm.accounts : []
  return list.filter((a) => a && a.enabled !== false && typeof a.apiKey === 'string' && a.apiKey.trim())
}

/** Return ordered candidate keys/accounts for a custom model (round-robin across matching pool accounts, skipping cooled-down keys). */
export function resolveAccountCandidates(cfg, modelCfg) {
  const now = Date.now()
  const pool = getCustomAccounts(cfg)
  const prov = String(modelCfg?.provider || 'openai').toLowerCase()
  let matched = []
  if (Array.isArray(modelCfg?.accountIds) && modelCfg.accountIds.length) {
    const want = new Set(modelCfg.accountIds)
    matched = pool.filter((a) => want.has(a.id))
  } else {
    matched = pool.filter((a) => a.provider === prov || !a.provider)
  }
  const active = matched.filter((a) => (accountCooldowns.get(a.id) || 0) <= now)
  const ordered = active.length ? active : matched
  const candidates = []
  if (ordered.length) {
    const start = accountRrIdx % ordered.length
    accountRrIdx = (accountRrIdx + 1) % 1000000
    for (let i = 0; i < ordered.length; i++) {
      const a = ordered[(start + i) % ordered.length]
      candidates.push({ id: a.id, name: a.name, apiKey: a.apiKey, baseUrl: a.baseUrl || modelCfg.baseUrl })
    }
  }
  if (modelCfg?.apiKey && !candidates.some((c) => c.apiKey === modelCfg.apiKey)) {
    candidates.push({ id: 'model-default', name: 'Default Key', apiKey: modelCfg.apiKey, baseUrl: modelCfg.baseUrl })
  }
  if (!candidates.length) {
    candidates.push({ id: 'none', name: 'No Key', apiKey: '', baseUrl: modelCfg?.baseUrl || '' })
  }
  return candidates
}

export function markAccountCooldown(accountId, ttlMs = 60000) {
  if (!accountId || accountId === 'none') return
  accountCooldowns.set(accountId, Date.now() + ttlMs)
}

/** Pick next active Gemini/Antigravity pool account, honoring modelAccountMap first, then activeAccountId, then round-robin. */
export function pickGeminiPoolToken(cfg, modelId = '') {
  const now = Date.now()
  const pool = getCustomAccounts(cfg).filter((a) => a.provider === 'gemini')
  if (!pool.length) return null
  const isAvailable = (a) => (accountCooldowns.get(a.id) || 0) <= now

  const mid = String(modelId || '').toLowerCase()
  const map = cfg?.customModels?.modelAccountMap
  if (mid && map && typeof map === 'object') {
    const entries = Object.entries(map).sort((a, b) => b[0].length - a[0].length)
    for (const [needle, accId] of entries) {
      if (needle && mid.includes(needle.toLowerCase())) {
        const pinned = pool.find((a) => a.id === accId)
        if (pinned && isAvailable(pinned)) return pinned
        break
      }
    }
  }

  const pin = String(cfg?.customModels?.activeAccountId || 'auto').trim()
  if (pin && pin !== 'auto') {
    const preferred = pool.find((a) => a.id === pin)
    if (preferred && isAvailable(preferred)) return preferred
  }
  const active = pool.filter(isAvailable)
  let candidates = (pin && pin !== 'auto') ? active.filter((a) => a.id !== pin) : active
  if (!candidates.length && pin && pin !== 'auto') candidates = pool.filter((a) => a.id !== pin)
  if (!candidates.length) candidates = active.length ? active : pool
  const idx = accountRrIdx % candidates.length
  accountRrIdx = (accountRrIdx + 1) % 1000000
  return candidates[idx]
}

/** Summarize Cloud Code fetchAvailableModels quotaInfo into compact per-model usage list. */
export function summarizeAvailableUsage(data) {
  const modelsMap = data?.models && typeof data.models === 'object' ? data.models : {}
  const out = []
  for (const [id, info] of Object.entries(modelsMap)) {
    if (!info || typeof info !== 'object') continue
    if (info.disabled) continue
    out.push({
      id,
      displayName: info.displayName || id,
      remainingFraction: info.quotaInfo?.remainingFraction ?? null,
      resetTime: info.quotaInfo?.resetTime ?? null,
    })
  }
  return out
}

export function getCustomModels(cfg) {
  const cm = cfg?.customModels
  if (!cm || cm.enabled === false) return []
  const list = Array.isArray(cm.models) ? cm.models : []
  return list.filter((m) => m && typeof m.id === 'string' && m.id.trim())
}

export function extractModelId(parsed, reqUrl = '') {
  const raw = parsed?.model || parsed?.request?.model || ''
  if (raw) {
    const s = String(raw).trim()
    return s.startsWith('models/') ? s.slice('models/'.length) : s
  }
  const m = String(reqUrl || '').match(/\/models\/([^/:?]+)/)
  return m ? decodeURIComponent(m[1]) : ''
}

export function findCustomModel(cfg, parsed, reqUrl = '') {
  const list = getCustomModels(cfg)
  if (!list.length) return null
  const id = extractModelId(parsed, reqUrl)
  if (!id) return null
  return list.find((m) => m.id === id || m.model === id || m._enumSlot === id || (m.slot && m.slot === id)) || null
}

/** Merge custom models into Cloud Code fetchAvailableModels JSON response. */
export function mergeAvailableModels(bodyText, cfg) {
  const list = getCustomModels(cfg)
  if (!list.length) return { changed: false, body: bodyText }
  let data
  try { data = JSON.parse(bodyText) } catch { return { changed: false, body: bodyText } }
  if (!data || typeof data !== 'object') return { changed: false, body: bodyText }
  if (!data.models || typeof data.models !== 'object') data.models = {}

  const template = Object.values(data.models).find((v) => v && typeof v === 'object' && !v.disabled && v.model)
    || Object.values(data.models).find((v) => v && typeof v === 'object')
    || {}

  const usedEnums = new Set(Object.values(data.models).map((v) => v?.model).filter(Boolean))
  let nextSlotNum = 900

  for (const m of list) {
    if (m.slot && data.models[m.slot]) {
      data.models[m.slot] = {
        ...data.models[m.slot],
        displayName: m.displayName || m.id,
        quotaInfo: { remainingFraction: 1 },
      }
      continue
    }
    while (usedEnums.has(`MODEL_PLACEHOLDER_M${nextSlotNum}`)) nextSlotNum++
    const enumSlot = `MODEL_PLACEHOLDER_M${nextSlotNum++}`
    usedEnums.add(enumSlot)
    m._enumSlot = enumSlot

    const entry = {
      ...template,
      displayName: m.displayName || m.id,
      model: enumSlot,
      disabled: false,
      supportsImages: m.supportsImages !== false,
      supportsThinking: Boolean(m.supportsThinking),
      recommended: true,
      maxTokens: Number(m.maxTokens || template.maxTokens || 128000),
      maxOutputTokens: Number(m.maxOutputTokens || template.maxOutputTokens || 8192),
      quotaInfo: { remainingFraction: 1 },
    }
    delete entry.tagTitle
    delete entry.betaWarningMessage
    delete entry.beta
    if (!entry.supportsThinking) {
      delete entry.thinkingBudget
      delete entry.minThinkingBudget
    }
    data.models[m.id] = entry
    for (const sortKey of ['agentModelSorts', 'clientModelSorts']) {
      const sorts = data[sortKey]
      if (Array.isArray(sorts) && sorts[0]?.groups?.[0]?.modelIds && Array.isArray(sorts[0].groups[0].modelIds)) {
        if (!sorts[0].groups[0].modelIds.includes(m.id)) {
          sorts[0].groups[0].modelIds.push(m.id)
        }
      }
    }
    if (Array.isArray(data.commandModelIds) && !data.commandModelIds.includes(m.id)) {
      data.commandModelIds.push(m.id)
    }
  }
  return { changed: true, body: JSON.stringify(data) }
}

function partsToText(parts) {
  if (!Array.isArray(parts)) return ''
  return parts.map((p) => (typeof p?.text === 'string' ? p.text : '')).filter(Boolean).join('\n')
}

/** Convert Gemini/Cloud Code request object to OpenAI Chat Completions payload. */
export function toOpenAiPayload(reqObj, modelCfg, stream) {
  const messages = []
  const sysText = partsToText(reqObj?.systemInstruction?.parts)
  if (sysText) messages.push({ role: 'system', content: sysText })

  let callSeq = 0
  const pendingCalls = new Map()

  for (const turn of (reqObj?.contents || [])) {
    const role = turn?.role === 'model' ? 'assistant' : 'user'
    const parts = Array.isArray(turn?.parts) ? turn.parts : []
    const textChunks = []
    const toolCalls = []
    const toolResults = []

    for (const p of parts) {
      if (typeof p?.text === 'string' && !p.thought) {
        textChunks.push(p.text)
      } else if (p?.functionCall) {
        const id = p.functionCall.id || ('call_' + (++callSeq))
        pendingCalls.set(p.functionCall.name, id)
        toolCalls.push({
          id,
          type: 'function',
          function: {
            name: p.functionCall.name,
            arguments: JSON.stringify(p.functionCall.args || {}),
          },
        })
      } else if (p?.functionResponse) {
        const id = p.functionResponse.id || pendingCalls.get(p.functionResponse.name) || ('call_' + (++callSeq))
        toolResults.push({
          role: 'tool',
          tool_call_id: id,
          content: JSON.stringify(p.functionResponse.response ?? {}),
        })
      }
    }

    if (toolResults.length) {
      for (const tr of toolResults) messages.push(tr)
      if (textChunks.length) messages.push({ role, content: textChunks.join('\n') })
    } else if (toolCalls.length) {
      const msg = { role: 'assistant', tool_calls: toolCalls }
      if (textChunks.length) msg.content = textChunks.join('\n')
      messages.push(msg)
    } else if (textChunks.length) {
      messages.push({ role, content: textChunks.join('\n') })
    }
  }

  const payload = {
    model: modelCfg.model || modelCfg.id,
    messages,
    stream: Boolean(stream),
  }

  const gc = reqObj?.generationConfig
  if (gc && typeof gc.temperature === 'number') payload.temperature = gc.temperature
  if (gc && typeof gc.maxOutputTokens === 'number') payload.max_tokens = gc.maxOutputTokens

  const tools = []
  for (const t of (reqObj?.tools || [])) {
    for (const fn of (t?.functionDeclarations || [])) {
      tools.push({
        type: 'function',
        function: {
          name: fn.name,
          description: fn.description || '',
          parameters: fn.parameters || fn.parametersJsonSchema || { type: 'object', properties: {} },
        },
      })
    }
  }
  if (tools.length) payload.tools = tools
  return payload
}

/** Convert Gemini/Cloud Code request object to Anthropic Messages payload. */
export function toAnthropicPayload(reqObj, modelCfg, stream) {
  const sysText = partsToText(reqObj?.systemInstruction?.parts)
  const messages = []
  let callSeq = 0
  const pendingCalls = new Map()

  for (const turn of (reqObj?.contents || [])) {
    const role = turn?.role === 'model' ? 'assistant' : 'user'
    const parts = Array.isArray(turn?.parts) ? turn.parts : []
    const content = []

    for (const p of parts) {
      if (typeof p?.text === 'string' && !p.thought && p.text) {
        content.push({ type: 'text', text: p.text })
      } else if (p?.functionCall) {
        const id = p.functionCall.id || ('toolu_' + (++callSeq))
        pendingCalls.set(p.functionCall.name, id)
        content.push({ type: 'tool_use', id, name: p.functionCall.name, input: p.functionCall.args || {} })
      } else if (p?.functionResponse) {
        const id = p.functionResponse.id || pendingCalls.get(p.functionResponse.name) || ('toolu_' + (++callSeq))
        content.push({ type: 'tool_result', tool_use_id: id, content: JSON.stringify(p.functionResponse.response ?? {}) })
      }
    }
    if (content.length) messages.push({ role, content })
  }

  const payload = {
    model: modelCfg.model || modelCfg.id,
    max_tokens: Number(reqObj?.generationConfig?.maxOutputTokens || modelCfg.maxOutputTokens || 8192),
    messages,
    stream: Boolean(stream),
  }
  if (sysText) payload.system = sysText
  if (typeof reqObj?.generationConfig?.temperature === 'number') payload.temperature = reqObj.generationConfig.temperature

  const tools = []
  for (const t of (reqObj?.tools || [])) {
    for (const fn of (t?.functionDeclarations || [])) {
      tools.push({
        name: fn.name,
        description: fn.description || '',
        input_schema: fn.parameters || fn.parametersJsonSchema || { type: 'object', properties: {} },
      })
    }
  }
  if (tools.length) payload.tools = tools
  return payload
}

function cloudCodeEnvelope(parts, finishReason, wrapped) {
  const cand = { content: { role: 'model', parts }, index: 0 }
  if (finishReason) cand.finishReason = finishReason
  const inner = { candidates: [cand] }
  return wrapped ? { response: inner } : inner
}

function sendJsonRequest(urlStr, headers, bodyStr, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr)
    const fn = u.protocol === 'https:' ? httpsRequest : httpRequest
    const req = fn(u, {
      method: 'POST',
      headers: { ...headers, 'content-length': Buffer.byteLength(bodyStr) },
      timeout: timeoutMs,
    }, (up) => resolve(up))
    req.on('timeout', () => req.destroy(new Error('custom-model-timeout')))
    req.on('error', reject)
    req.end(bodyStr)
  })
}

function resolveEndpoint(modelCfg) {
  const prov = String(modelCfg.provider || 'openai').toLowerCase()
  const base = String(modelCfg.baseUrl || (
    prov === 'ollama' ? 'http://127.0.0.1:11434/v1'
      : prov === 'anthropic' ? 'https://api.anthropic.com/v1'
        : prov === 'copilot' ? 'https://api.githubcopilot.com'
          : 'https://api.openai.com/v1'
  )).replace(/\/+$/, '')

  if (prov === 'anthropic') {
    return { prov, url: base.endsWith('/messages') ? base : `${base}/messages` }
  }
  return { prov, url: base.endsWith('/chat/completions') ? base : `${base}/chat/completions` }
}

const CLI_PROVIDERS = new Set(['opencode-cli', 'copilot-cli', 'claude-cli'])
const ANSI_RE = /\x1b\[[0-9;]*[a-zA-Z]/g

function stripAnsi(s, trim = true) {
  const out = String(s || '').replace(ANSI_RE, '')
  return trim ? out.trim() : out
}

function killProcessTree(cp) {
  if (!cp || !cp.pid) return
  try {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/PID', String(cp.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
    } else {
      cp.kill('SIGTERM')
    }
  } catch {
    try { cp.kill() } catch {}
  }
}

function runCmdCapture(cmd, args, { stdinText = null, timeoutMs = 90000, onStdout = null, signal = null } = {}) {
  return new Promise((resolve, reject) => {
    const isWin = process.platform === 'win32'
    const exe = isWin ? 'cmd.exe' : cmd
    const fullArgs = isWin ? ['/d', '/s', '/c', cmd, ...args] : args
    const cp = spawn(exe, fullArgs, { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] })
    let out = '', err = '', done = false
    const finish = (fn, val) => {
      if (done) return
      done = true
      clearTimeout(timer)
      if (signal && onAbort) signal.removeEventListener('abort', onAbort)
      fn(val)
    }
    const onAbort = () => {
      killProcessTree(cp)
      finish(reject, new Error('cli-aborted'))
    }
    if (signal) {
      if (signal.aborted) return onAbort()
      signal.addEventListener('abort', onAbort, { once: true })
    }
    const timer = setTimeout(() => {
      killProcessTree(cp)
      finish(reject, new Error('cli-timeout'))
    }, timeoutMs)
    cp.stdout.on('data', (c) => {
      const s = c.toString('utf8')
      out += s
      if (onStdout) {
        const clean = stripAnsi(s, false)
        if (clean) onStdout(clean)
      }
    })
    cp.stderr.on('data', (c) => { err += c.toString('utf8') })
    cp.on('error', (e) => finish(reject, e))
    cp.on('close', (code) => {
      finish(resolve, { code: code ?? 0, stdout: stripAnsi(out), stderr: stripAnsi(err) })
    })
    if (stdinText != null) cp.stdin.end(stdinText)
    else cp.stdin.end()
  })
}

function compactText(s, maxLen) {
  const str = String(s || '').trim()
  if (str.length <= maxLen) return str
  return str.slice(0, maxLen) + '\n... [truncated]'
}

function promptFromRequest(reqObj, maxChars = 12000) {
  const turns = []
  for (const turn of (reqObj?.contents || [])) {
    const role = turn?.role === 'model' ? 'Assistant' : 'User'
    const bits = []
    for (const p of (turn?.parts || [])) {
      if (typeof p?.text === 'string' && !p.thought && p.text.trim()) {
        bits.push(compactText(p.text, 3500))
      } else if (p?.functionCall) {
        bits.push(`[ToolCall ${p.functionCall.name}] ${compactText(JSON.stringify(p.functionCall.args || {}), 400)}`)
      } else if (p?.functionResponse) {
        bits.push(`[ToolResult ${p.functionResponse.name}] ${compactText(JSON.stringify(p.functionResponse.response ?? {}), 600)}`)
      }
    }
    if (bits.length) turns.push(`[${role}]\n${bits.join('\n')}`)
  }
  if (!turns.length) return 'Hello'
  const kept = []
  let total = 0
  for (let i = turns.length - 1; i >= 0; i--) {
    const t = turns[i]
    if (kept.length > 0 && total + t.length > maxChars) break
    kept.unshift(t)
    total += t.length
  }
  return kept.join('\n\n').trim() || 'Hello'
}

function parseOpenCodeJsonLine(line) {
  const s = String(line || '').trim()
  if (!s) return null
  if (!s.startsWith('{')) return { kind: 'text', text: s + '\n' }
  let ev
  try { ev = JSON.parse(s) } catch { return { kind: 'text', text: s + '\n' } }
  const t = ev?.type || ev?.part?.type || ''
  if (t === 'text' && typeof ev?.part?.text === 'string') {
    return { kind: 'text', text: ev.part.text }
  }
  if (t === 'tool_use' || t === 'tool' || ev?.part?.type === 'tool') {
    const toolName = ev?.part?.tool || ev?.tool || 'tool'
    const state = ev?.part?.state || {}
    const title = state.title || state.input?.filePath || state.input?.path || state.input?.command || ''
    const detail = title ? ` (${String(title).slice(0, 80)})` : ''
    return { kind: 'status', text: `\n▸ [OpenCode · ${toolName}]${detail}\n` }
  }
  if (t === 'error') {
    const msg = ev?.error?.message || ev?.message || JSON.stringify(ev)
    return { kind: 'text', text: `\n[OpenCode Error: ${String(msg).slice(0, 240)}]\n` }
  }
  return null
}

async function runCliModel(prov, model, promptText, timeoutMs = 90000, opts = {}) {
  const m = String(model || '').trim()
  if (prov === 'opencode-cli') {
    const args = ['run', '--archived', '--auto', '--format', 'json']
    if (m) args.push('--model', m)
    let lineBuf = ''
    let collectedText = ''
    const userOnStdout = opts.onStdout
    const handleLine = (ln) => {
      const parsed = parseOpenCodeJsonLine(ln)
      if (!parsed) return
      if (parsed.kind === 'text') collectedText += parsed.text
      if (userOnStdout) userOnStdout(parsed.text)
    }
    const r = await runCmdCapture('opencode', args, {
      ...opts,
      stdinText: promptText,
      timeoutMs,
      onStdout: (chunk) => {
        lineBuf += chunk
        const lines = lineBuf.split(/\r?\n/)
        lineBuf = lines.pop() || ''
        for (const ln of lines) handleLine(ln)
      },
    })
    if (lineBuf.trim()) handleLine(lineBuf)
    return { ...r, stdout: (collectedText || r.stdout).trim() }
  }
  if (prov === 'copilot-cli') {
    const safePrompt = promptText.length > 6000 ? promptText.slice(-6000) : promptText
    const args = ['-p', safePrompt.replace(/\r?\n/g, ' ')]
    if (m) args.push('--model', m)
    return runCmdCapture('copilot', args, { timeoutMs, ...opts })
  }
  if (prov === 'claude-cli') {
    const safePrompt = promptText.length > 6000 ? promptText.slice(-6000) : promptText
    const args = ['-p', safePrompt.replace(/\r?\n/g, ' ')]
    if (m) args.push('--model', m)
    return runCmdCapture('claude', args, { timeoutMs, ...opts })
  }
  throw new Error('unsupported-cli-provider: ' + prov)
}

/** Route a Cloud Code generateContent / streamGenerateContent request to a configured custom model. */
export async function handleCustomModelRequest(reqUrl, parsed, modelCfg, res, { say = () => {}, timeoutMs = 120000, cfg = {} } = {}) {
  const wrapped = Boolean(parsed && typeof parsed === 'object' && 'request' in parsed)
  const reqObj = wrapped ? parsed.request : parsed
  const isStream = /streamGenerateContent/i.test(String(reqUrl || ''))
  const rawProv = String(modelCfg.provider || 'openai').toLowerCase()

  if (CLI_PROVIDERS.has(rawProv)) {
    const modelLabel = modelCfg.model || modelCfg.id
    say(`CUSTOM-CLI ${modelCfg.id} -> ${rawProv} (${modelLabel})`)
    const promptText = promptFromRequest(reqObj)
    const ac = new AbortController()
    const onClose = () => { if (!res.writableEnded) ac.abort() }
    res.on('close', onClose)

    if (isStream) {
      res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' })
      const emitCli = (parts, finishReason = null) => {
        if (res.writableEnded) return
        res.write(`data: ${JSON.stringify(cloudCodeEnvelope(parts, finishReason, wrapped))}\n\n`)
      }
      emitCli([{ text: `[AgArmor · Đang gọi ${rawProv} (${modelLabel})...]\n\n` }])
      const ping = setInterval(() => {
        if (!res.writableEnded) res.write(': ping\n\n')
      }, 8000)
      let streamed = false
      try {
        const r = await runCliModel(rawProv, modelLabel, promptText, timeoutMs, {
          signal: ac.signal,
          onStdout: (chunk) => {
            streamed = true
            emitCli([{ text: chunk }])
          },
        })
        clearInterval(ping)
        res.off('close', onClose)
        if (r.code !== 0 && !r.stdout) {
          emitCli([{ text: `\n[Lỗi ${rawProv}: ${(r.stderr || `exit ${r.code}`).slice(0, 300)}]` }], 'STOP')
        } else if (!streamed) {
          emitCli([{ text: r.stdout || r.stderr || 'OK' }], 'STOP')
        } else {
          emitCli([{ text: '' }], 'STOP')
        }
        return res.end()
      } catch (e) {
        clearInterval(ping)
        res.off('close', onClose)
        say(`CUSTOM-CLI-ERR ${modelCfg.id} ${e.message}`)
        if (!res.writableEnded) {
          emitCli([{ text: `\n[Lỗi ${rawProv}: ${e.message}]` }], 'STOP')
          res.end()
        }
        return
      }
    }

    try {
      const r = await runCliModel(rawProv, modelLabel, promptText, timeoutMs, { signal: ac.signal })
      res.off('close', onClose)
      const text = r.stdout || r.stderr || ''
      if (r.code !== 0 && !r.stdout) {
        res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' })
        return res.end(JSON.stringify({ error: { message: r.stderr || `CLI exit ${r.code}` } }))
      }
      const env = cloudCodeEnvelope([{ text: text || 'OK' }], 'STOP', wrapped)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      return res.end(JSON.stringify(env))
    } catch (e) {
      res.off('close', onClose)
      say(`CUSTOM-CLI-ERR ${modelCfg.id} ${e.message}`)
      res.writeHead(504, { 'content-type': 'application/json; charset=utf-8' })
      return res.end(JSON.stringify({ error: { message: e.message } }))
    }
  }

  const candidates = resolveAccountCandidates(cfg, modelCfg)
  let up = null
  let lastErrText = ''
  let activeCand = candidates[0]
  let url = ''
  let prov = ''

  for (const cand of candidates) {
    activeCand = cand
    const effCfg = { ...modelCfg, apiKey: cand.apiKey, baseUrl: cand.baseUrl || modelCfg.baseUrl }
    const ep = resolveEndpoint(effCfg)
    prov = ep.prov
    url = ep.url

    const headers = { 'content-type': 'application/json' }
    if (prov === 'anthropic') {
      if (effCfg.apiKey) headers['x-api-key'] = effCfg.apiKey
      headers['anthropic-version'] = '2023-06-01'
    } else if (prov === 'copilot') {
      if (effCfg.apiKey) headers['authorization'] = `Bearer ${effCfg.apiKey}`
      headers['editor-version'] = 'vscode/1.96.0'
      headers['copilot-integration-id'] = 'vscode-chat'
    } else if (effCfg.apiKey) {
      headers['authorization'] = `Bearer ${effCfg.apiKey}`
    }

    const payload = prov === 'anthropic'
      ? toAnthropicPayload(reqObj, effCfg, isStream)
      : toOpenAiPayload(reqObj, effCfg, isStream)

    say(`CUSTOM-MODEL ${modelCfg.id} acc=${cand.name} -> ${prov} (${url}) stream=${isStream ? 1 : 0}`)
    up = await sendJsonRequest(url, headers, JSON.stringify(payload), timeoutMs)
    if (up.statusCode < 400) break

    const errChunks = []
    for await (const c of up) errChunks.push(c)
    lastErrText = Buffer.concat(errChunks).toString('utf8')
    if ((up.statusCode === 429 || up.statusCode === 401 || up.statusCode === 403 || /quota|rate|limit/i.test(lastErrText)) && candidates.length > 1) {
      markAccountCooldown(cand.id, 60000)
      say(`CUSTOM-MODEL-FAILOVER ${cand.name} status=${up.statusCode} -> next account`)
      continue
    }
    break
  }

  if (!up || up.statusCode >= 400) {
    say(`CUSTOM-MODEL-ERR ${up?.statusCode || 502} ${lastErrText.slice(0, 120)}`)
    res.writeHead(up?.statusCode || 502, { 'content-type': 'application/json; charset=utf-8' })
    return res.end(lastErrText || JSON.stringify({ error: { message: 'All pool accounts failed' } }))
  }

  if (!isStream) {
    const chunks = []
    for await (const c of up) chunks.push(c)
    const raw = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    const parts = []
    if (prov === 'anthropic') {
      for (const b of (raw.content || [])) {
        if (b.type === 'text' && b.text) parts.push({ text: b.text })
        else if (b.type === 'tool_use') parts.push({ functionCall: { id: b.id, name: b.name, args: b.input || {} } })
      }
    } else {
      const msg = raw?.choices?.[0]?.message || {}
      if (msg.content) parts.push({ text: msg.content })
      for (const tc of (msg.tool_calls || [])) {
        let args = {}
        try { args = JSON.parse(tc.function?.arguments || '{}') } catch {}
        parts.push({ functionCall: { id: tc.id, name: tc.function?.name, args } })
      }
    }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify(cloudCodeEnvelope(parts.length ? parts : [{ text: '' }], 'STOP', wrapped)))
  }

  // Streaming SSE translation
  res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache' })
  let buf = ''
  const pendingTools = new Map()
  const anthTools = new Map()
  let finished = false

  const emit = (parts, finishReason = null) => {
    res.write(`data: ${JSON.stringify(cloudCodeEnvelope(parts, finishReason, wrapped))}\n\n`)
  }

  const flushTools = () => {
    const parts = []
    for (const tc of pendingTools.values()) {
      let args = {}
      try { args = JSON.parse(tc.args || '{}') } catch {}
      parts.push({ functionCall: { id: tc.id, name: tc.name, args } })
    }
    pendingTools.clear()
    if (parts.length) emit(parts, 'STOP')
  }

  for await (const chunk of up) {
    buf += chunk.toString('utf8')
    const lines = buf.split(/\r?\n/)
    buf = lines.pop() || ''
    for (const line of lines) {
      if (!line.startsWith('data:')) continue
      const payloadStr = line.slice(5).trim()
      if (!payloadStr) continue
      if (payloadStr === '[DONE]') {
        flushTools()
        if (!finished) { emit([{ text: '' }], 'STOP'); finished = true }
        continue
      }
      let ev
      try { ev = JSON.parse(payloadStr) } catch { continue }

      if (prov === 'anthropic') {
        if (ev.type === 'content_block_start' && ev.content_block?.type === 'tool_use') {
          anthTools.set(ev.index, { id: ev.content_block.id, name: ev.content_block.name, args: '' })
        } else if (ev.type === 'content_block_delta') {
          if (ev.delta?.type === 'text_delta' && ev.delta.text) emit([{ text: ev.delta.text }])
          else if (ev.delta?.type === 'input_json_delta' && anthTools.has(ev.index)) {
            anthTools.get(ev.index).args += ev.delta.partial_json || ''
          }
        } else if (ev.type === 'content_block_stop' && anthTools.has(ev.index)) {
          const t = anthTools.get(ev.index); anthTools.delete(ev.index)
          let args = {}
          try { args = JSON.parse(t.args || '{}') } catch {}
          emit([{ functionCall: { id: t.id, name: t.name, args } }])
        } else if (ev.type === 'message_stop') {
          emit([{ text: '' }], 'STOP'); finished = true
        }
      } else {
        const ch = ev?.choices?.[0]
        if (!ch) continue
        const d = ch.delta || {}
        if (typeof d.content === 'string' && d.content) emit([{ text: d.content }])
        for (const tc of (d.tool_calls || [])) {
          const idx = tc.index ?? 0
          const cur = pendingTools.get(idx) || { id: tc.id || ('call_' + idx), name: tc.function?.name || '', args: '' }
          if (tc.id) cur.id = tc.id
          if (tc.function?.name) cur.name = tc.function.name
          if (tc.function?.arguments) cur.args += tc.function.arguments
          pendingTools.set(idx, cur)
        }
        if (ch.finish_reason) {
          flushTools()
          if (!finished) { emit([{ text: '' }], 'STOP'); finished = true }
        }
      }
    }
  }
  if (!finished) { flushTools(); emit([{ text: '' }], 'STOP') }
  res.end()
}

function sendRawRequest(urlStr, method, headers, bodyStr = null, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr)
    const fn = u.protocol === 'https:' ? httpsRequest : httpRequest
    const h = { ...headers }
    if (bodyStr != null) h['content-length'] = Buffer.byteLength(bodyStr)
    const req = fn(u, { method, headers: h, timeout: timeoutMs }, (up) => {
      const chunks = []
      up.on('data', (c) => chunks.push(c))
      up.on('end', () => resolve({ status: up.statusCode, text: Buffer.concat(chunks).toString('utf8') }))
      up.on('error', reject)
    })
    req.on('timeout', () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    if (bodyStr != null) req.end(bodyStr)
    else req.end()
  })
}

function authHeadersFor(prov, apiKey) {
  const h = { accept: 'application/json' }
  if (prov === 'anthropic') {
    if (apiKey) h['x-api-key'] = apiKey
    h['anthropic-version'] = '2023-06-01'
  } else if (prov === 'copilot') {
    if (apiKey) h.authorization = `Bearer ${apiKey}`
    h['editor-version'] = 'vscode/1.96.0'
    h['copilot-integration-id'] = 'vscode-chat'
  } else if (apiKey) {
    h.authorization = `Bearer ${apiKey}`
  }
  return h
}

/** Auto-fetch available model IDs from OpenAI-compatible, Ollama, Copilot, Anthropic, or local CLIs. */
export async function fetchProviderModels({ provider = 'openai', baseUrl = '', apiKey = '' } = {}) {
  const prov = String(provider || 'openai').toLowerCase()
  if (prov === 'opencode-cli') {
    const r = await runCmdCapture('opencode', ['models'], { timeoutMs: 20000 })
    if (r.code !== 0 && !r.stdout) {
      return { ok: false, error: r.stderr || 'Không chạy được lệnh opencode models', models: [] }
    }
    const seen = new Set()
    const models = []
    for (const ln of r.stdout.split(/\r?\n/)) {
      const id = ln.trim()
      if (!id || /\s/.test(id) || seen.has(id)) continue
      seen.add(id)
      models.push({ id, name: id })
    }
    models.sort((a, b) => a.id.localeCompare(b.id))
    return { ok: true, status: 200, models }
  }
  if (prov === 'copilot-cli') {
    const ids = ['gpt-4.1', 'gpt-5', 'gpt-5-mini', 'claude-sonnet-4.5', 'claude-opus-4.5', 'gemini-2.5-pro', 'o4-mini']
    return { ok: true, status: 200, models: ids.map((id) => ({ id, name: id + ' (Copilot CLI)' })) }
  }
  if (prov === 'claude-cli') {
    const ids = ['claude-sonnet-4-5', 'claude-opus-4-5', 'claude-haiku-4-5']
    return { ok: true, status: 200, models: ids.map((id) => ({ id, name: id + ' (Claude CLI)' })) }
  }

  const base = String(baseUrl || (
    prov === 'ollama' ? 'http://127.0.0.1:11434/v1'
      : prov === 'anthropic' ? 'https://api.anthropic.com/v1'
        : prov === 'copilot' ? 'https://api.githubcopilot.com'
          : 'https://api.openai.com/v1'
  )).replace(/\/+$/, '').replace(/\/chat\/completions$|\/messages$/, '')

  const url = base.endsWith('/models') ? base : `${base}/models`
  const r = await sendRawRequest(url, 'GET', authHeadersFor(prov, apiKey), null, 15000)
  if (r.status >= 400) {
    return { ok: false, status: r.status, error: r.text.slice(0, 220) || `HTTP ${r.status}`, models: [] }
  }
  let data
  try { data = JSON.parse(r.text) } catch {
    return { ok: false, status: r.status, error: 'Phản hồi không phải JSON hợp lệ', models: [] }
  }
  const rawArr = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : (Array.isArray(data?.models) ? data.models : []))
  const seen = new Set()
  const models = []
  for (const it of rawArr) {
    const id = typeof it === 'string' ? it : String(it?.id || it?.name || it?.model || '').trim()
    if (!id || seen.has(id)) continue
    seen.add(id)
    const name = typeof it === 'object' ? String(it?.display_name || it?.displayName || it?.name || id).trim() : id
    models.push({ id, name })
  }
  models.sort((a, b) => a.id.localeCompare(b.id))
  return { ok: true, status: r.status, models }
}

/** Run a quick 1-turn live connectivity test against a custom model. */
export async function testProviderModel({ provider = 'openai', baseUrl = '', apiKey = '', model = '' } = {}) {
  if (!model || !String(model).trim()) return { ok: false, error: 'Chưa nhập Model ID' }
  const rawProv = String(provider || 'openai').toLowerCase()
  if (CLI_PROVIDERS.has(rawProv)) {
    const t0 = Date.now()
    const r = await runCliModel(rawProv, model, 'Reply with OK only.', 30000)
    const latencyMs = Date.now() - t0
    if (r.code !== 0 && !r.stdout) {
      return { ok: false, status: r.code, latencyMs, error: (r.stderr || `CLI exit ${r.code}`).slice(0, 220) }
    }
    return { ok: true, status: 200, latencyMs, reply: (r.stdout || 'OK').slice(0, 80) }
  }
  const { prov, url } = resolveEndpoint({ provider, baseUrl })
  const headers = { ...authHeadersFor(prov, apiKey), 'content-type': 'application/json' }
  const payload = prov === 'anthropic'
    ? { model: String(model).trim(), max_tokens: 16, messages: [{ role: 'user', content: 'Reply with OK' }] }
    : { model: String(model).trim(), max_tokens: 16, stream: false, messages: [{ role: 'user', content: 'Reply with OK' }] }

  const t0 = Date.now()
  const r = await sendRawRequest(url, 'POST', headers, JSON.stringify(payload), 20000)
  const latencyMs = Date.now() - t0
  if (r.status >= 400) {
    return { ok: false, status: r.status, latencyMs, error: r.text.slice(0, 220) || `HTTP ${r.status}` }
  }
  let reply = ''
  try {
    const j = JSON.parse(r.text)
    if (prov === 'anthropic') reply = j?.content?.[0]?.text || ''
    else reply = j?.choices?.[0]?.message?.content || j?.choices?.[0]?.message?.reasoning_content || ''
  } catch {}
  return { ok: true, status: r.status, latencyMs, reply: String(reply || 'OK').trim().slice(0, 80) }
}
