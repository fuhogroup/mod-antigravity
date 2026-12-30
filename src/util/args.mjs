export const FLAGS = new Set([
  'apply', 'json', 'force', 'force-foreign', 'dry', 'with-acl', 'clean', 'with-hosts',
  'help', 'version', 'all', 'verbose', 'auto-profile', 'proxy-only',
])
export const OPTS = new Set([
  'layer', 'workspaces', 'attempts', 'target', 'gate-mode', 'accept', 'accept-all',
  'dir', 'out', 'host', 'patches', 'limit', 'mode', 'port', 'id', 'cdp', 'min-score',
])

export class ArgError extends Error {}

export function parseArgs(argv) {
  const flags = {}
  const opts = {}
  const rest = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) { rest.push(a); continue }
    const body = a.slice(2)
    const eq = body.indexOf('=')
    if (eq > 0) {
      const k = body.slice(0, eq)
      if (!OPTS.has(k)) throw new ArgError(`unknown option --${k}`)
      opts[k] = body.slice(eq + 1)
      continue
    }
    if (FLAGS.has(body)) { flags[body] = true; continue }
    if (OPTS.has(body)) {
      const v = argv[i + 1]
      if (v === undefined || v.startsWith('--')) throw new ArgError(`--${body} needs a value`)
      opts[body] = v
      i++
      continue
    }
    throw new ArgError(`unknown flag --${body}`)
  }
  return { flags, opts, rest }
}

/** Exit codes: 0 OK, 1 Action Needed, 2 Fatal, 3 Skip/Cooldown */
export const EXIT = { OK: 0, ACTION: 1, FATAL: 2, SKIP: 3 }

export const USAGE = `agarmor <lệnh> [tùy chọn]

  status     [--json] [--host=]                 Tóm tắt trạng thái tất cả các lớp
  verify     [--json] [--layer=] [--host=]       Kiểm tra bản vá đã áp dụng và tính toàn vẹn
  doctor     [--json] [--host=]                  Kiểm tra môi trường trước khi cài đặt
  host probe [--json] [--host=]                  Kiểm tra phiên bản host, điểm neo và shape gate
  autoprofile [--apply] [--min-score=80] [--host=]
                                                 Tự động tổng hợp & neo lại hồ sơ host
  sandbox    --target=<path> [--apply] [--json]  Thử nghiệm bộ cài/thư mục Antigravity mới trong sandbox
  install    [--apply] [--layer=] [--proxy-only] [--auto-profile] [--force]
                                                 Cài đặt theo lớp (mặc định chạy thử dry-run)
  ensure     [--apply] [--force] [--auto-profile]
                                                 Tự phục hồi đồng bộ tất cả các lớp
  rollback   --layer=<name>                      Hoàn tác một lớp cụ thể
  uninstall  [--apply]                           Hoàn tác toàn bộ các lớp và tắt proxy
  reanchor   [--accept=|--accept-all] [--apply]  Neo lại thủ công các điểm dò nhị phân bị lệch
  divert     <start|stop|restart|status>         Quản lý proxy định tuyến cục bộ
  rules      <audit|disarm>                      Kiểm tra hoặc vô hiệu hóa quy tắc workspace
  armor      <status|edit|reset>                 Quản lý ghi đè system prompt
  probe      <bank|measure|alive> [--gate-mode=observe|enforce]
  selftest                                       Chạy tự kiểm tra độc lập (ASAR/hooks/state/scorer)

Mã thoát: 0 Thành công | 1 Cần xử lý | 2 Lỗi nghiêm trọng | 3 Bỏ qua/Đang chờ`
