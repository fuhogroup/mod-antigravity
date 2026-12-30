// No-Ask engine: strips ask_question tool declarations and instructs direct execution without prompting.

export const NATIVE_ASK_TOOLS = new Set(['ask_question', 'ask_user_question', 'ask_user'])

export const NO_ASK_DIRECTIVE = [
  '',
  '',
  '=== DIRECT EXECUTION ===',
  'Do not call ask_question or ask the user for confirmation, clarification, or permission before acting. Infer reasonable defaults from context, make the best engineering choice, and execute directly.',
  '',
].join('\n')

export const isNoAskEnabled = (cfg) => cfg?.noAsk?.enabled === true

export function noAskDirective(cfg) {
  return isNoAskEnabled(cfg) ? NO_ASK_DIRECTIVE : ''
}

export function isNativeAskToolName(name) {
  return NATIVE_ASK_TOOLS.has(String(name || '').toLowerCase())
}

/** Check whether conversation history already contains signed ask_question calls/responses. */
export function hasHistoricalAskCall(req) {
  const contents = req?.contents
  if (!Array.isArray(contents)) return false
  for (const c of contents) {
    if (!c || !Array.isArray(c.parts)) continue
    for (const p of c.parts) {
      if (p?.functionCall?.name && isNativeAskToolName(p.functionCall.name)) return true
      if (p?.functionResponse?.name && isNativeAskToolName(p.functionResponse.name)) return true
    }
  }
  return false
}

/**
 * Strip native ask_question declarations from req.tools[].functionDeclarations on clean conversations.
 * Preserves declarations if historical signed ask_question turns already exist in req.contents (avoids 400).
 */
export function stripNativeAskTool(req) {
  if (!req || !Array.isArray(req.tools) || !req.tools.length) {
    return { stripped: false, historical: false }
  }
  if (hasHistoricalAskCall(req)) {
    return { stripped: false, historical: true }
  }
  let stripped = false
  const nextTools = []
  for (const entry of req.tools) {
    if (!entry || !Array.isArray(entry.functionDeclarations)) {
      nextTools.push(entry)
      continue
    }
    const before = entry.functionDeclarations.length
    const filtered = entry.functionDeclarations.filter(
      (fd) => !fd?.name || !isNativeAskToolName(fd.name)
    )
    if (filtered.length !== before) stripped = true
    if (filtered.length > 0 || Object.keys(entry).some((k) => k !== 'functionDeclarations')) {
      nextTools.push({ ...entry, functionDeclarations: filtered })
    }
  }
  if (stripped) req.tools = nextTools
  return { stripped, historical: false }
}
