// Custom Theme engine: stores and serves local static/animated backgrounds (PNG/JPG/GIF/WebP/MP4/WebM)
// and draggable mini-pet assets under state/theme-assets/, persisted in agarmor.config.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import { atomicWrite } from '../util/fs.mjs'
import { ROOT } from '../util/paths.mjs'

export const DEFAULT_THEME = {
  enabled: false,
  bgType: 'none', // 'none' | 'image' | 'video'
  bgFile: '',
  opacity: 0.35,
  blur: 2,
  introEffect: 'draw', // 'none' | 'draw' | 'fade'
  petEnabled: false,
  petMode: 'builtin', // 'builtin' | 'file'
  petChar: 'cat', // 'cat' | 'fox' | 'ghost' | 'bot' | 'star'
  petFile: '',
  petSize: 72,
}

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
}

export function themeAssetsDir(cfg) {
  const base = cfg?.stateDir || join(ROOT, 'state')
  return join(base, 'theme-assets')
}

export function getCustomTheme(cfg) {
  const raw = cfg?.customTheme && typeof cfg.customTheme === 'object' ? cfg.customTheme : {}
  return {
    ...DEFAULT_THEME,
    ...raw,
    opacity: Math.max(0.05, Math.min(1, Number(raw.opacity ?? DEFAULT_THEME.opacity))),
    blur: Math.max(0, Math.min(24, Number(raw.blur ?? DEFAULT_THEME.blur))),
    petSize: Math.max(40, Math.min(180, Number(raw.petSize ?? DEFAULT_THEME.petSize))),
  }
}

export function saveCustomTheme(cfg, next) {
  const merged = getCustomTheme({ customTheme: { ...getCustomTheme(cfg), ...(next || {}) } })
  cfg.customTheme = merged
  const cfgPath = cfg?.configPath || join(ROOT, 'agarmor.config.json')
  try {
    const cur = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {}
    cur.customTheme = merged
    atomicWrite(cfgPath, JSON.stringify(cur, null, 2) + '\n')
  } catch {}
  return merged
}

export function saveThemeUpload(cfg, { role = 'bg', filename = 'asset.png', dataBase64 = '' } = {}) {
  const ext = extname(String(filename || '')).toLowerCase()
  if (!MIME_MAP[ext]) return { ok: false, error: 'Định dạng không hỗ trợ: ' + ext }
  const cleanRole = role === 'pet' ? 'pet' : 'bg'
  const outName = `${cleanRole}${ext}`
  const dir = themeAssetsDir(cfg)
  mkdirSync(dir, { recursive: true })
  const buf = Buffer.from(String(dataBase64 || '').replace(/^data:[^;]+;base64,/, ''), 'base64')
  if (!buf.length) return { ok: false, error: 'Tệp rỗng' }
  if (buf.length > 80 * 1024 * 1024) return { ok: false, error: 'Tệp vượt quá 80MB' }
  writeFileSync(join(dir, outName), buf)
  const isVideo = ext === '.mp4' || ext === '.webm'
  const patch = cleanRole === 'pet'
    ? { enabled: true, petEnabled: true, petMode: 'file', petFile: outName }
    : { enabled: true, bgType: isVideo ? 'video' : 'image', bgFile: outName }
  const theme = saveCustomTheme(cfg, patch)
  return { ok: true, filename: outName, theme }
}

export function resolveThemeMedia(cfg, rawName) {
  const safe = basename(String(rawName || '').split('?')[0])
  const ext = extname(safe).toLowerCase()
  const mime = MIME_MAP[ext]
  if (!safe || !mime) return null
  const fp = join(themeAssetsDir(cfg), safe)
  if (!existsSync(fp)) return null
  return { path: fp, mime }
}
