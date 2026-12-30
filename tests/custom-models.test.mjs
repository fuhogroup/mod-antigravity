import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mergeAvailableModels, toOpenAiPayload, toAnthropicPayload, findCustomModel, fetchProviderModels, testProviderModel, resolveAccountCandidates, markAccountCooldown, pickGeminiPoolToken, summarizeAvailableUsage } from '../src/layers/customModels.mjs'
import { createDivertServer, buildGoogleOAuthTokenParams } from '../src/layers/divert.mjs'

const TRACKED = []
const listen = (srv) => {
  TRACKED.push(srv)
  return new Promise((r) => srv.listen(0, '127.0.0.1', r))
}
after(async () => {
  for (const s of TRACKED) {
    try { s.closeAllConnections?.() } catch {}
    try { s.closeIdleConnections?.() } catch {}
    await new Promise((r) => s.close(() => r()))
  }
})

test('customModels: mergeAvailableModels injects custom entries into Cloud Code response', () => {
  const cfg = {
    customModels: {
      enabled: true,
      models: [
        { id: 'gpt-4o', displayName: 'GPT-4o (OpenAI)', provider: 'openai', model: 'gpt-4o' },
        { id: 'qwen-local', displayName: 'Qwen 2.5 (Ollama)', provider: 'ollama', model: 'qwen2.5:14b' },
      ],
    },
  }
  const orig = JSON.stringify({
    models: { 'gemini-2.5-pro': { displayName: 'Gemini 2.5 Pro', modelProvider: 'MODEL_PROVIDER_GOOGLE' } },
    agentModelSorts: [{ displayName: 'Recommended', groups: [{ modelIds: ['gemini-2.5-pro'] }] }],
    clientModelSorts: [{ displayName: 'Default', groups: [{ modelIds: ['gemini-2.5-pro'] }] }],
  })
  const res = mergeAvailableModels(orig, cfg)
  assert.equal(res.changed, true)
  const parsed = JSON.parse(res.body)
  assert.ok(parsed.models['gemini-2.5-pro'])
  assert.equal(parsed.models['gpt-4o'].displayName, 'GPT-4o (OpenAI)')
  assert.equal(parsed.models['gpt-4o'].model, 'MODEL_PLACEHOLDER_M900')
  assert.equal(parsed.models['qwen-local'].displayName, 'Qwen 2.5 (Ollama)')
  assert.equal(parsed.models['qwen-local'].model, 'MODEL_PLACEHOLDER_M901')
  assert.equal(parsed.models['gpt-4o'].quotaInfo.remainingFraction, 1)
  assert.ok(parsed.agentModelSorts[0].groups[0].modelIds.includes('gpt-4o'))
  assert.ok(parsed.clientModelSorts[0].groups[0].modelIds.includes('qwen-local'))
})

test('customModels: toOpenAiPayload and toAnthropicPayload translate system, history, and tool calls', () => {
  const reqObj = {
    systemInstruction: { parts: [{ text: 'Be concise.' }] },
    contents: [
      { role: 'user', parts: [{ text: 'Read a.txt' }] },
      { role: 'model', parts: [{ functionCall: { id: 'c1', name: 'read_file', args: { path: 'a.txt' } } }] },
      { role: 'user', parts: [{ functionResponse: { id: 'c1', name: 'read_file', response: { text: 'hello' } } }] },
    ],
    generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
  }
  const oai = toOpenAiPayload(reqObj, { id: 'gpt-4o', model: 'gpt-4o' }, true)
  assert.equal(oai.stream, true)
  assert.equal(oai.messages[0].role, 'system')
  assert.equal(oai.messages[2].tool_calls[0].function.name, 'read_file')
  assert.equal(oai.messages[3].role, 'tool')

  const ant = toAnthropicPayload(reqObj, { id: 'claude-3-7', model: 'claude-3-7-sonnet-latest' }, false)
  assert.equal(ant.system, 'Be concise.')
  assert.equal(ant.messages[1].content[0].type, 'tool_use')
  assert.equal(ant.messages[2].content[0].type, 'tool_result')
})

test('customModels: divert proxy merges fetchAvailableModels and streams OpenAI SSE in Cloud Code format', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'agarmor-cm-'))
  const upstreamCloud = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ models: { 'gemini-2.5-flash': { displayName: 'Gemini 2.5 Flash' } } }))
  })
  const mockOpenAi = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/event-stream' })
    res.write('data: {"choices":[{"delta":{"content":"Xin chào "}}]}\n\n')
    res.write('data: {"choices":[{"delta":{"content":"từ GPT-4o"},"finish_reason":"stop"}]}\n\n')
    res.write('data: [DONE]\n\n')
    res.end()
  })

  await listen(upstreamCloud)
  await listen(mockOpenAi)
  const cloudPort = upstreamCloud.address().port
  const oaiPort = mockOpenAi.address().port

  mkdirSync(join(dir, 'config'), { recursive: true })
  const cfg = {
    stateDir: dir,
    logDir: dir,
    assetsDir: dir,
    geminiHome: dir,
    divert: {
      port: 0,
      upstream: `http://127.0.0.1:${cloudPort}`,
      apiUpstream: `http://127.0.0.1:${cloudPort}`,
      mode: 'inject',
      proxy: 'direct',
    },
    customModels: {
      enabled: true,
      models: [
        {
          id: 'gpt-4o-custom',
          displayName: 'GPT-4o Custom',
          provider: 'openai',
          baseUrl: `http://127.0.0.1:${oaiPort}/v1`,
          apiKey: 'test-key',
          model: 'gpt-4o',
        },
      ],
    },
  }

  const d = createDivertServer(cfg)
  await listen(d.server)
  try {
    const dPort = d.server.address().port

    // 1. fetchAvailableModels should include gpt-4o-custom
    const rModels = await fetch(`http://127.0.0.1:${dPort}/v1internal:fetchAvailableModels`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    })
    assert.equal(rModels.status, 200)
    const mJson = await rModels.json()
    assert.ok(mJson.models['gemini-2.5-flash'])
    assert.equal(mJson.models['gpt-4o-custom'].displayName, 'GPT-4o Custom')

    // 2. streamGenerateContent for gpt-4o-custom should route to mockOpenAi and emit Cloud Code SSE
    assert.ok(findCustomModel(cfg, { model: 'gpt-4o-custom' }))
    const rGen = await fetch(`http://127.0.0.1:${dPort}/v1internal:streamGenerateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-custom',
        request: { contents: [{ role: 'user', parts: [{ text: 'Hi' }] }] },
      }),
    })
    assert.equal(rGen.status, 200)
    const sse = await rGen.text()
    assert.ok(sse.includes('Xin chào '))
    assert.ok(sse.includes('từ GPT-4o'))
    assert.ok(sse.includes('"finishReason":"STOP"'))
  } finally {
    try { rmSync(dir, { recursive: true, force: true }) } catch {}
  }
})

test('customModels: fetchProviderModels and testProviderModel query OpenAI-compatible endpoints', async () => {
  const srv = createServer((req, res) => {
    if (req.url === '/v1/models' && req.method === 'GET') {
      res.writeHead(200, { 'content-type': 'application/json' })
      return res.end(JSON.stringify({ data: [{ id: 'gpt-4o' }, { id: 'deepseek-r1', name: 'DeepSeek R1' }] }))
    }
    if (req.url === '/v1/chat/completions' && req.method === 'POST') {
      res.writeHead(200, { 'content-type': 'application/json' })
      return res.end(JSON.stringify({ choices: [{ message: { content: 'OK' } }] }))
    }
    res.writeHead(404); res.end('not found')
  })
  await listen(srv)
  const port = srv.address().port
  const fetched = await fetchProviderModels({ provider: 'openai', baseUrl: `http://127.0.0.1:${port}/v1`, apiKey: 'k' })
  assert.equal(fetched.ok, true)
  assert.equal(fetched.models.length, 2)
  assert.equal(fetched.models[0].id, 'deepseek-r1')

  const tested = await testProviderModel({ provider: 'openai', baseUrl: `http://127.0.0.1:${port}/v1`, apiKey: 'k', model: 'deepseek-r1' })
  assert.equal(tested.ok, true)
  assert.equal(tested.reply, 'OK')
})

test('customModels account pool: rotates round-robin and skips cooled-down accounts', () => {
  const cfg = {
    customModels: {
      enabled: true,
      accounts: [
        { id: 'acc-1', name: 'Plus-1', provider: 'openai', apiKey: 'sk-one', enabled: true },
        { id: 'acc-2', name: 'Plus-2', provider: 'openai', apiKey: 'sk-two', enabled: true },
      ],
      models: [{ id: 'gpt-4o', provider: 'openai', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o' }],
    },
  }
  const c1 = resolveAccountCandidates(cfg, cfg.customModels.models[0])
  const c2 = resolveAccountCandidates(cfg, cfg.customModels.models[0])
  assert.equal(c1.length, 2)
  assert.notEqual(c1[0].id, c2[0].id)

  markAccountCooldown('acc-1', 60000)
  const c3 = resolveAccountCandidates(cfg, cfg.customModels.models[0])
  assert.equal(c3[0].id, 'acc-2')
})

test('customModels: OAuth token exchange includes required client_id and client_secret parameters', () => {
  const params = buildGoogleOAuthTokenParams({
    code: 'test-code',
    codeVerifier: 'test-verifier',
    redirectUri: 'http://127.0.0.1:4321/oauth-callback',
    clientSecret: 'test-secret',
  })
  assert.deepEqual(Object.fromEntries(params), {
    client_id: '1071006060591-tmhssin2h21lcre235vtolojh4g403ep.apps.googleusercontent.com',
    client_secret: 'test-secret',
    code: 'test-code',
    code_verifier: 'test-verifier',
    redirect_uri: 'http://127.0.0.1:4321/oauth-callback',
    grant_type: 'authorization_code',
  })
})

test('customModels: pickGeminiPoolToken pins activeAccountId and round-robins when auto', () => {
  const cfg = {
    customModels: {
      enabled: true,
      activeAccountId: 'g-2',
      accounts: [
        { id: 'g-1', name: 'Gemini 1', provider: 'gemini', apiKey: 'tok-1', enabled: true },
        { id: 'g-2', name: 'Gemini 2', provider: 'gemini', apiKey: 'tok-2', enabled: true },
      ],
    },
  }
  assert.equal(pickGeminiPoolToken(cfg)?.id, 'g-2')
  assert.equal(pickGeminiPoolToken(cfg)?.id, 'g-2')

  cfg.customModels.activeAccountId = 'auto'
  const first = pickGeminiPoolToken(cfg)
  const second = pickGeminiPoolToken(cfg)
  assert.deepEqual([first.id, second.id].sort(), ['g-1', 'g-2'])

  // 3-account pool rotation & cooldown skip
  cfg.customModels.accounts.push({ id: 'g-3', name: 'Gemini 3', provider: 'gemini', apiKey: 'tok-3', enabled: true })
  markAccountCooldown('g-2', 60000)
  const picked = [pickGeminiPoolToken(cfg)?.id, pickGeminiPoolToken(cfg)?.id]
  assert.ok(!picked.includes('g-2'))
})

test('customModels: summarizeAvailableUsage extracts quotaInfo from fetchAvailableModels', () => {
  const body = {
    models: {
      'gemini-2.5-pro': {
        displayName: 'Gemini 2.5 Pro',
        quotaInfo: { remainingFraction: 0.4, resetTime: '2026-12-31T00:00:00Z' },
      },
      'gemini-2.5-flash': {
        displayName: 'Gemini 2.5 Flash',
        quotaInfo: { remainingFraction: 1, resetTime: '2027-01-01T00:00:00Z' },
      },
    },
  }
  assert.deepEqual(summarizeAvailableUsage(body), [
    { id: 'gemini-2.5-pro', displayName: 'Gemini 2.5 Pro', remainingFraction: 0.4, resetTime: '2026-12-31T00:00:00Z' },
    { id: 'gemini-2.5-flash', displayName: 'Gemini 2.5 Flash', remainingFraction: 1, resetTime: '2027-01-01T00:00:00Z' },
  ])
})

test('customModels: pickGeminiPoolToken routes mapped models and round-robins unmapped ones', () => {
  const cfg = {
    customModels: {
      enabled: true,
      activeAccountId: 'auto',
      accounts: [
        { id: 'acc-carbon', name: 'Carbon', provider: 'gemini', apiKey: 'tok-carbon', enabled: true },
        { id: 'acc-helium', name: 'Helium', provider: 'gemini', apiKey: 'tok-helium', enabled: true },
      ],
      modelAccountMap: { carbon: 'acc-carbon', helium: 'acc-helium' },
    },
  }

  assert.equal(pickGeminiPoolToken(cfg, 'gemini-carbon-medium')?.id, cfg.customModels.modelAccountMap.carbon)
  assert.equal(pickGeminiPoolToken(cfg, 'gemini-helium-medium')?.id, cfg.customModels.modelAccountMap.helium)

  const rr = [
    pickGeminiPoolToken(cfg, 'gemini-unmapped-medium')?.id,
    pickGeminiPoolToken(cfg, 'gemini-unmapped-medium')?.id,
  ]
  assert.deepEqual(rr.sort(), ['acc-carbon', 'acc-helium'])
})
