#!/usr/bin/env node
// Lightweight CLI delegation runner for Gemini -> local CLIs (opencode, copilot, claude).
// Usage:
//   node scripts/delegate-cli.mjs --cli opencode --model opencode/deepseek-v4.1-flash-free --prompt "Explain ..."
//   node scripts/delegate-cli.mjs --cli copilot --model gpt-4.1 --file prompt.txt
//   node scripts/delegate-cli.mjs --cli claude --model claude-sonnet-4-5 --prompt "Review ..." --cwd C:\path\to\project
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'

const ANSI_RE = /\x1b\[[0-9;]*[a-zA-Z]/g

function parseArgs(argv) {
  const out = { cli: 'opencode', model: '', prompt: '', file: '', cwd: process.cwd(), timeoutMs: 120000 }
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i]
    const v = argv[i + 1]
    if (k === '--cli' && v) { out.cli = v.toLowerCase(); i++ }
    else if (k === '--model' && v) { out.model = v; i++ }
    else if (k === '--prompt' && v) { out.prompt = v; i++ }
    else if (k === '--file' && v) { out.file = v; i++ }
    else if (k === '--cwd' && v) { out.cwd = v; i++ }
    else if (k === '--timeout' && v) { out.timeoutMs = Number(v) || out.timeoutMs; i++ }
  }
  return out
}

const opts = parseArgs(process.argv.slice(2))
let prompt = opts.prompt
if (!prompt && opts.file) {
  prompt = readFileSync(opts.file, 'utf8')
}
if (!prompt.trim()) {
  console.error('Missing --prompt or --file')
  process.exit(1)
}

const isWin = process.platform === 'win32'
let cmd = opts.cli
let args = []
let useStdin = false

if (opts.cli === 'opencode') {
  cmd = 'opencode'
  args = ['run', '--archived', '--auto']
  if (opts.model) args.push('--model', opts.model)
  useStdin = true
} else if (opts.cli === 'copilot') {
  cmd = 'copilot'
  const safe = prompt.slice(0, 6000).replace(/\r?\n/g, ' ')
  args = ['-p', safe]
  if (opts.model) args.push('--model', opts.model)
} else if (opts.cli === 'claude') {
  cmd = 'claude'
  const safe = prompt.slice(0, 6000).replace(/\r?\n/g, ' ')
  args = ['-p', safe]
  if (opts.model) args.push('--model', opts.model)
} else {
  console.error('Unsupported --cli: ' + opts.cli)
  process.exit(1)
}

const exe = isWin ? 'cmd.exe' : cmd
const fullArgs = isWin ? ['/d', '/s', '/c', cmd, ...args] : args
const cp = spawn(exe, fullArgs, { cwd: opts.cwd, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] })

const timer = setTimeout(() => {
  try {
    if (isWin && cp.pid) spawn('taskkill', ['/PID', String(cp.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
    else cp.kill('SIGTERM')
  } catch {}
  console.error('[delegate-cli] timeout after ' + opts.timeoutMs + 'ms')
  process.exit(124)
}, opts.timeoutMs)

cp.stdout.on('data', (c) => process.stdout.write(c.toString('utf8').replace(ANSI_RE, '')))
cp.stderr.on('data', (c) => process.stderr.write(c.toString('utf8').replace(ANSI_RE, '')))
cp.on('error', (e) => {
  clearTimeout(timer)
  console.error('[delegate-cli] error: ' + e.message)
  process.exit(1)
})
cp.on('close', (code) => {
  clearTimeout(timer)
  process.exit(code ?? 0)
})

if (useStdin) cp.stdin.end(prompt)
else cp.stdin.end()
