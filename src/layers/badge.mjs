// UI badge, frosted-glass IDE theme, Comfortaa UI font, Win10 rounded corners + 8-edge resize, and draggable Steps widget (v28).
import { readEntry } from '../host/asar/read.mjs'
import { ROOT } from '../util/paths.mjs'

export const MARK = '/* agarmor-badge v43 */'
export const OLD_MARKS = [
  '/* agarmor-badge v1 */', '/* agarmor-badge v2 */', '/* agarmor-badge v3 */', '/* agarmor-badge v4 */',
  '/* agarmor-badge v5 */', '/* agarmor-badge v6 */', '/* agarmor-badge v7 */', '/* agarmor-badge v8 */',
  '/* agarmor-badge v9 */', '/* agarmor-badge v10 */', '/* agarmor-badge v11 */', '/* agarmor-badge v12 */',
  '/* agarmor-badge v13 */', '/* agarmor-badge v14 */', '/* agarmor-badge v15 */', '/* agarmor-badge v16 */',
  '/* agarmor-badge v17 */', '/* agarmor-badge v18 */', '/* agarmor-badge v19 */', '/* agarmor-badge v20 */',
  '/* agarmor-badge v21 */', '/* agarmor-badge v22 */', '/* agarmor-badge v23 */', '/* agarmor-badge v24 */',
  '/* agarmor-badge v25 */', '/* agarmor-badge v26 */', '/* agarmor-badge v27 */', '/* agarmor-badge v28 */',
  '/* agarmor-badge v29 */', '/* agarmor-badge v30 */', '/* agarmor-badge v31 */', '/* agarmor-badge v32 */',
  '/* agarmor-badge v33 */', '/* agarmor-badge v34 */', '/* agarmor-badge v35 */', '/* agarmor-badge v36 */',
  '/* agarmor-badge v37 */', '/* agarmor-badge v38 */', '/* agarmor-badge v39 */', '/* agarmor-badge v40 */', '/* agarmor-badge v41 */', '/* agarmor-badge v42 */',
  MARK,
]
export const TEXT = 'AgArmor'
export const SOURCE = 'https://github.com/BlackPure/AgArmor'
export const TARGET_ENTRY = '/dist/main.js'
export const HUB_RE = '^https?:\\\\/\\\\/127\\\\.0\\\\.0\\\\.1'

const SVG_WM = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200" width="640" height="200">',
  '<defs><linearGradient id="ag-g" x1="0%" y1="0%" x2="100%" y2="100%">',
  '<stop offset="0%" stop-color="#8cb4ff"/><stop offset="56%" stop-color="#b8a4ff"/><stop offset="100%" stop-color="#f2a6c8"/>',
  '</linearGradient></defs>',
  '<path d="M98 38 L142 56 V96 C142 126 121 147 98 158 C75 147 54 126 54 96 V56 Z" fill="url(#ag-g)" fill-opacity="0.18" stroke="url(#ag-g)" stroke-width="5" stroke-linejoin="round"/>',
  '<text x="174" y="122" font-family="Segoe UI, system-ui, sans-serif" font-size="70" font-weight="800" fill="url(#ag-g)" letter-spacing="1.5">AgArmor</text>',
  '</svg>',
].join('')

/** Built-in vector emblem data URL (optional; disabled by default for a clean canvas). */
export function logoSrc() {
  return 'data:image/svg+xml;base64,' + Buffer.from(SVG_WM, 'utf8').toString('base64')
}

export function badgeOptsFrom(cfg) {
  const w = cfg?.watermark || {}
  return {
    watermark: w.enabled !== false,
    bg: typeof w.bg === 'string' && w.bg.trim() ? w.bg.trim() : '#0b1020',
    logo: w.logo === true,
    logoOpacity: typeof w.logoOpacity === 'number' ? w.logoOpacity : 0.08,
    font: w.font !== false,
    rounded: w.rounded !== false,
    steps: cfg?.steps?.analogue === true,
    port: Number(cfg?.divert?.port || 50100),
    kitRoot: ROOT,
  }
}

export function badgeCfgSig(opts = {}) {
  const wm = opts.watermark !== false ? 1 : 0
  const bg = typeof opts.bg === 'string' && opts.bg.trim() ? opts.bg.trim() : '#0b1020'
  const logo = opts.logo === true ? 1 : 0
  const op = typeof opts.logoOpacity === 'number' ? opts.logoOpacity : 0.08
  const font = opts.font !== false ? 1 : 0
  const rounded = opts.rounded !== false ? 1 : 0
  const steps = opts.steps === true ? 1 : 0
  const port = Number(opts.port || 50100)
  const kit = typeof opts.kitRoot === 'string' && opts.kitRoot ? opts.kitRoot : ''
  return `/* agarmor-badge-cfg:wm=${wm};bg=${bg};logo=${logo};op=${op};font=${font};rnd=${rounded};steps=${steps};port=${port};kit=${kit} */`
}

export const badgeJs = (logoSrcUrl = '', {
  watermark = true, bg = '#0b1020', logo = false, logoOpacity = 0.08, font = true, rounded = true, steps = false, port = 50100,
} = {}) => {
  const bgHex = typeof bg === 'string' && bg.trim() ? bg.trim() : '#0b1020'
  const showLogo = Boolean(watermark && logo && logoSrcUrl)
  const fontPort = Number(port || 50100)
  const fontCss = font
    ? [
      `@font-face{font-family:'AgArmor Comfortaa';font-style:normal;font-weight:400;font-display:swap;src:local('Comfortaa'),url('http://127.0.0.1:${fontPort}/__agarmor_font/Comfortaa-Regular.ttf') format('truetype')}`,
      `@font-face{font-family:'AgArmor Comfortaa';font-style:normal;font-weight:500;font-display:swap;src:local('Comfortaa Medium'),local('Comfortaa'),url('http://127.0.0.1:${fontPort}/__agarmor_font/Comfortaa-SemiBold.ttf') format('truetype')}`,
      `@font-face{font-family:'AgArmor Comfortaa';font-style:normal;font-weight:600;font-display:swap;src:local('Comfortaa SemiBold'),local('Comfortaa'),url('http://127.0.0.1:${fontPort}/__agarmor_font/Comfortaa-SemiBold.ttf') format('truetype')}`,
      `@font-face{font-family:'AgArmor Comfortaa';font-style:normal;font-weight:700;font-display:swap;src:local('Comfortaa Bold'),local('Comfortaa'),url('http://127.0.0.1:${fontPort}/__agarmor_font/Comfortaa-Bold.ttf') format('truetype')}`,
      `:root,html{--font-sans:'AgArmor Comfortaa','Comfortaa',system-ui,"Segoe UI",sans-serif!important;--font-ui:'AgArmor Comfortaa','Comfortaa',system-ui,"Segoe UI",sans-serif!important;--font-body:'AgArmor Comfortaa','Comfortaa',system-ui,"Segoe UI",sans-serif!important;--font-display:'AgArmor Comfortaa','Comfortaa',system-ui,"Segoe UI",sans-serif!important}`,
      `html,body,button,input,textarea,select,[data-lexical-editor],#agarmor-badge{font-family:'AgArmor Comfortaa','Comfortaa',system-ui,"Segoe UI",sans-serif!important}`,
      `code,pre,kbd,samp,code *,pre *,.monaco-editor,.monaco-editor *,.xterm,.xterm *,.cm-editor,.cm-editor *,[class*="font-mono"],[class*="monospace"],[data-code-block],[data-code-block] *{font-family:var(--font-mono,"Cascadia Code","JetBrains Mono",Consolas,ui-monospace,SFMono-Regular,Menlo,monospace)!important}`,
    ].join('')
    : ''
  const wmCss = watermark
    ? [
      ':root,html{',
      `--background:${bgHex}!important;--content:#0d1326!important;--foreground:#edf3ff!important;`,
      '--primary:#93b7ff!important;--primary-foreground:#090e1c!important;--link:#9bc0ff!important;',
      '--secondary:rgba(147,183,255,.11)!important;--secondary-foreground:#c4d5f7!important;',
      '--muted:rgba(147,183,255,.065)!important;--muted-foreground:#849bc7!important;--placeholder:#6277a3!important;',
      '--sidebar:rgba(12,18,36,.88)!important;--sidebar-secondary:rgba(147,183,255,.13)!important;--sidebar-muted:rgba(147,183,255,.06)!important;',
      '--shell:#090e1c!important;--card:rgba(18,27,52,.72)!important;--card-border:rgba(147,183,255,.22)!important;',
      '--border:rgba(147,183,255,.14)!important;--glass:rgba(18,27,52,.66)!important;',
      '--glass-border:rgba(147,183,255,.28)!important;--glass-highlight:rgba(255,255,255,.14)!important;',
      '--onyx-frame:rgba(13,20,39,.82)!important;--onyx-well:rgba(10,15,30,.76)!important;',
      '--onyx-raised:rgba(21,31,60,.76)!important;--onyx-selected:rgba(125,166,255,.22)!important;--onyx-key:rgba(147,183,255,.18)!important;',
      '--home-glow:radial-gradient(circle at 50% 35%,rgba(125,166,255,.18),rgba(174,154,255,.10) 45%,transparent 72%)!important;',
      '--editor-selection-background:rgba(147,183,255,.30)!important;',
      `background:${bgHex}!important;color-scheme:dark!important}`,
      `body{background:${bgHex}!important}`,
      'body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;',
      'background:radial-gradient(620px circle at 14% 12%,rgba(125,166,255,.13),transparent 60%),',
      'radial-gradient(560px circle at 88% 82%,rgba(242,166,200,.10),transparent 62%),',
      'radial-gradient(520px circle at 58% 22%,rgba(174,154,255,.09),transparent 60%)}',
      '.surface-composer{background:linear-gradient(135deg,rgba(147,183,255,.34),rgba(174,154,255,.22),rgba(242,166,200,.28))!important;',
      'box-shadow:0 8px 32px rgba(4,8,20,.45)!important}',
      '.surface-composer-card{background:rgba(15,22,42,.80)!important;',
      'backdrop-filter:blur(18px) saturate(145%)!important;-webkit-backdrop-filter:blur(18px) saturate(145%)!important;',
      'box-shadow:inset 0 1px 0 rgba(255,255,255,.13)!important}',
      '.surface-glass{background:rgba(16,24,46,.74)!important;',
      'backdrop-filter:blur(16px) saturate(140%)!important;-webkit-backdrop-filter:blur(16px) saturate(140%)!important;',
      'border-color:rgba(147,183,255,.24)!important}',
      '#agarmor-watermark{position:fixed;left:0;top:0;display:flex;align-items:center;justify-content:center;',
      'pointer-events:none;z-index:4;user-select:none;transition:none;overflow:hidden;mix-blend-mode:screen}',
      '#agarmor-watermark img{width:min(420px,42vw);max-width:100%;max-height:100%;height:auto;',
      `opacity:${logoOpacity};image-rendering:auto}`,
    ].join('')
    : ''

  const stepsCss = steps
    ? [
      '@keyframes agPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}',
      '#agarmor-steps-card{position:fixed;top:46px;right:16px;width:268px;max-width:calc(100vw - 32px);z-index:2147482999;-webkit-app-region:no-drag;',
      'border-radius:14px;background:rgba(14,21,42,.88);backdrop-filter:blur(16px) saturate(145%);-webkit-backdrop-filter:blur(16px) saturate(145%);',
      'border:1px solid rgba(147,183,255,.28);box-shadow:0 10px 28px rgba(4,8,20,.52),inset 0 1px 0 rgba(255,255,255,.12);',
      'color:#e8f0ff;font-size:11.5px;line-height:1.35;overflow:hidden;display:none}',
      '#agarmor-steps-card.ag-show{display:block}',
      '#agarmor-steps-card.ag-dragging{opacity:.95;border-color:rgba(174,154,255,.6);box-shadow:0 14px 36px rgba(4,8,20,.68)}',
      '#agarmor-steps-head{display:flex;align-items:center;gap:7px;padding:7px 10px;cursor:grab;user-select:none;touch-action:none;',
      'border-bottom:1px solid rgba(147,183,255,.14);background:rgba(147,183,255,.06)}',
      '#agarmor-steps-card.ag-dragging #agarmor-steps-head{cursor:grabbing}',
      '#agarmor-steps-card.ag-collapsed #agarmor-steps-head{border-bottom:none}',
      '#agarmor-steps-title{flex:1;font-weight:700;font-size:11px;letter-spacing:.25px;color:#dce8ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#agarmor-steps-head .ag-sbtn{background:transparent;border:none;color:#93acd8;cursor:pointer;padding:1px 5px;border-radius:6px;font-size:11px;line-height:1.2}',
      '#agarmor-steps-head .ag-sbtn:hover{background:rgba(147,183,255,.16);color:#fff}',
      '#agarmor-steps-list{list-style:none;margin:0;padding:6px 10px 8px;max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;scrollbar-width:thin;scrollbar-color:rgba(147,183,255,.32) transparent}',
      '#agarmor-steps-list::-webkit-scrollbar{width:5px}',
      '#agarmor-steps-list::-webkit-scrollbar-thumb{background:rgba(147,183,255,.3);border-radius:4px}',
      '#agarmor-steps-card.ag-all-done{border-color:rgba(126,224,184,.42)}',
      '#agarmor-steps-card.ag-all-done #agarmor-steps-dot{background:#7ee0b8!important;box-shadow:0 0 8px rgba(126,224,184,.85)}',
      '#agarmor-steps-card.ag-collapsed #agarmor-steps-list{display:none}',
      '.ag-step-item{display:flex;align-items:center;gap:7px;min-height:18px}',
      '.ag-step-ic{width:13px;height:13px;flex:0 0 13px;display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700}',
      '.ag-step-ic.st-done{color:#7ee0b8}',
      '.ag-step-ic.st-in_progress::before{content:"";width:7px;height:7px;border-radius:50%;background:#7da6ff;box-shadow:0 0 8px rgba(125,166,255,.95);animation:agPulse 1.3s ease-in-out infinite}',
      '.ag-step-ic.st-pending::before{content:"";width:6px;height:6px;border-radius:50%;border:1.5px solid rgba(147,183,255,.45)}',
      '.ag-step-ic.st-failed{color:#f28ba8}',
      '.ag-step-ic.st-skipped{color:#7f93b8}',
      '.ag-step-txt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#d6e3fc}',
      '.ag-step-item.st-done .ag-step-txt{color:#8fa6cf}',
      '.ag-step-item.st-in_progress .ag-step-txt{color:#f5f8ff;font-weight:600}',
    ].join('')
    : ''

  return `(() => {
  const V = 34
  const WM = ${watermark ? 'true' : 'false'}
  const RND = ${rounded ? 'true' : 'false'}
  const STEPS_ON = ${steps ? 'true' : 'false'}
  const STEPS_URL = ${JSON.stringify('http://127.0.0.1:' + fontPort + '/__agarmor_steps')}
  const LOGO_ON = ${showLogo ? 'true' : 'false'}
  const LOGO = ${JSON.stringify(showLogo ? logoSrcUrl : '')}
  const REPO_URL = ${JSON.stringify(SOURCE)}

  const ensureStyles = () => {
    try {
      let st = document.getElementById('agarmor-badge-style')
      if (!st) {
        st = document.createElement('style')
        st.id = 'agarmor-badge-style'
        document.documentElement.appendChild(st)
      }
      st.textContent = [
        '#agarmor-badge{display:inline-flex;align-items:center;gap:6px;padding:3px 11px;border-radius:999px;',
        'background:rgba(15,23,44,.82);backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%);',
        'color:#ecf2ff;border:1px solid rgba(147,183,255,.36);',
        'font:700 11.5px/1.4 system-ui,"Segoe UI",sans-serif;letter-spacing:.4px;cursor:pointer;user-select:none;',
        'box-shadow:0 3px 12px rgba(4,8,20,.38),inset 0 1px 0 rgba(255,255,255,.15);',
        'transition:transform .16s ease,box-shadow .16s ease,border-color .16s ease}',
        '#agarmor-badge:hover{transform:translateY(-1px);border-color:rgba(194,180,255,.68);',
        'box-shadow:0 4px 16px rgba(125,166,255,.28),inset 0 1px 0 rgba(255,255,255,.22)}',
        '#agarmor-badge .ag-dot{width:6px;height:6px;border-radius:50%;',
        'background:linear-gradient(135deg,#7da6ff,#ae9aff,#f2a6c8);box-shadow:0 0 7px rgba(147,183,255,.85)}',
        '#agarmor-win-frame{position:fixed;inset:var(--ag-frame-top,0px) 0 0 0;pointer-events:none;z-index:2147483000;border-radius:16px;',
        'border:1px solid rgba(72,96,152,.28);box-shadow:none}',
        '#agarmor-resize-layer{position:fixed;inset:0;pointer-events:none;z-index:2147483002}',
        '.ag-rsz{position:fixed;pointer-events:auto;background:transparent;-webkit-app-region:no-drag}',
        '.ag-rsz-n{top:var(--ag-frame-top,0px);left:12px;right:152px;height:4px;cursor:ns-resize}',
        '.ag-rsz-s{bottom:0;left:12px;right:12px;height:6px;cursor:ns-resize}',
        '.ag-rsz-w{left:0;top:12px;bottom:12px;width:6px;cursor:ew-resize}',
        '.ag-rsz-e{right:0;top:38px;bottom:12px;width:6px;cursor:ew-resize}',
        '.ag-rsz-nw{top:var(--ag-frame-top,0px);left:0;width:10px;height:10px;cursor:nwse-resize}',
        '.ag-rsz-ne{display:none}',
        '.ag-rsz-sw{bottom:0;left:0;width:12px;height:12px;cursor:nesw-resize}',
        '.ag-rsz-se{bottom:0;right:0;width:12px;height:12px;cursor:nwse-resize}',
        '#agarmor-models-btn{margin-left:3px;padding:1px 5px;border:none;border-radius:999px;background:rgba(147,183,255,.16);color:#dce8ff;font-size:10px;cursor:pointer;line-height:1.3}',
        '#agarmor-models-btn:hover{background:rgba(147,183,255,.34);color:#fff}',
        '#agarmor-models-modal{position:fixed;inset:0;z-index:2147483050;display:none;align-items:center;justify-content:center;background:rgba(6,10,22,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);-webkit-app-region:no-drag}',
        '#agarmor-models-modal.ag-open{display:flex}',
        '#agarmor-models-box{width:520px;max-width:92vw;max-height:84vh;overflow:auto;border-radius:16px;padding:16px 18px;background:rgba(15,23,44,.94);border:1px solid rgba(147,183,255,.32);box-shadow:0 20px 50px rgba(0,0,0,.6);color:#ecf2ff;font:12px/1.45 system-ui,"Segoe UI",sans-serif}',
        '#agarmor-models-box h3{margin:0 0 10px;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:space-between}',
        '.ag-m-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}',
        '.ag-m-lbl{display:block;font-size:10.5px;color:#9eb6e0;margin-bottom:3px}',
        '.ag-m-inp,.ag-m-sel{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:8px;border:1px solid rgba(147,183,255,.26);background:#0a1022;color:#ecf2ff;font-size:11.5px;outline:none}',
        '.ag-m-inp:focus,.ag-m-sel:focus{border-color:#8cb4ff}',
        '.ag-m-btn{padding:6px 12px;border-radius:8px;border:1px solid rgba(147,183,255,.3);background:#1b2a4e;color:#ecf2ff;font-size:11.5px;font-weight:600;cursor:pointer}',
        '.ag-m-btn.primary{background:linear-gradient(135deg,#5a85ff,#8b74ff);border-color:transparent;color:#fff}',
        '.ag-m-btn:hover{filter:brightness(1.12)}',
        '.ag-m-list{margin:10px 0;display:flex;flex-direction:column;gap:6px}',
        '.ag-m-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;background:#0e1730;border:1px solid rgba(147,183,255,.18)}',
        '.ag-m-item-meta{font-size:10.5px;color:#8fa6cf;word-break:break-all}',
        '#ag-m-picker{display:none;margin-bottom:8px;padding:8px;border-radius:10px;background:#080e1f;border:1px solid rgba(147,183,255,.22)}',
        '#ag-m-picker.ag-show{display:block}',
        '#ag-m-pick-list{max-height:150px;overflow-y:auto;margin-top:6px;display:flex;flex-direction:column;gap:4px}',
        '.ag-m-pick-opt{text-align:left;padding:5px 8px;border-radius:7px;border:1px solid rgba(147,183,255,.14);background:#101a35;color:#dce8ff;font-size:11px;cursor:pointer}',
        '.ag-m-pick-opt:hover{background:#1b2c57;border-color:rgba(147,183,255,.45)}',
        '#agarmor-theme-btn{margin-left:2px;padding:1px 5px;border:none;border-radius:999px;background:rgba(194,180,255,.16);color:#f2e8ff;font-size:10px;cursor:pointer;line-height:1.3}',
        '#agarmor-theme-btn:hover{background:rgba(194,180,255,.36);color:#fff}',
        '#agarmor-custom-bg{position:fixed;inset:0;z-index:0;background:transparent;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .6s ease}',
        '#agarmor-custom-bg.ag-on{opacity:1}',
        '#agarmor-custom-bg img,#agarmor-custom-bg video{width:100%;height:100%;object-fit:cover;display:block;transition:opacity .3s ease,filter .3s ease}',
        'html[data-ag-custom-bg="1"]{--background:rgba(11,16,32,.38)!important;--content:rgba(13,19,38,.40)!important;--sidebar:rgba(10,15,30,.42)!important;--shell:rgba(9,14,28,.38)!important;--card:rgba(16,24,46,.52)!important;--glass:rgba(16,24,46,.48)!important;--onyx-frame:rgba(12,18,36,.44)!important;--onyx-well:rgba(10,15,30,.40)!important;--onyx-raised:rgba(20,30,58,.52)!important;background:#0b1020!important}',
        'html[data-ag-custom-bg="1"] body{background:transparent!important}',
        'html[data-ag-custom-bg="1"] #root,html[data-ag-custom-bg="1"] .monaco-workbench,html[data-ag-custom-bg="1"] .monaco-workbench .part{background:transparent!important}',
        'html[data-ag-custom-bg="1"] aside,html[data-ag-custom-bg="1"] nav{backdrop-filter:blur(8px) saturate(125%);-webkit-backdrop-filter:blur(8px) saturate(125%)}',
        '#agarmor-intro-fx{position:fixed;inset:0;z-index:2147482999;pointer-events:none;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%,rgba(147,183,255,.14),rgba(8,12,26,.92) 72%);animation:agIntroFade 1.8s ease forwards}',
        '@keyframes agIntroFade{0%{opacity:1;clip-path:circle(140% at 50% 50%)}72%{opacity:1;clip-path:circle(140% at 50% 50%)}100%{opacity:0;clip-path:circle(0% at 50% 50%);visibility:hidden}}',
        '#agarmor-intro-fx svg path{stroke-dasharray:900;stroke-dashoffset:900;animation:agSketchDraw 1.25s ease forwards}',
        '@keyframes agSketchDraw{to{stroke-dashoffset:0}}',
        '#agarmor-mini-pet{position:fixed;right:26px;bottom:64px;z-index:2147482990;cursor:grab;user-select:none;touch-action:none;display:none;flex-direction:column;align-items:center;justify-content:center;-webkit-app-region:no-drag;--ag-pet-accent:#8ec9ff}',
        '#agarmor-mini-pet.ag-on{display:flex}',
        '#agarmor-mini-pet.ag-drag{cursor:grabbing}',
        '#agarmor-pet-sprite{width:100%;height:100%;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45));animation:agPetBob 2.8s ease-in-out infinite;transition:transform .2s ease,filter .25s ease}',
        '#agarmor-mini-pet.ag-drag #agarmor-pet-sprite{animation:none}',
        '#agarmor-mini-pet.ag-happy #agarmor-pet-sprite{filter:drop-shadow(0 0 14px var(--ag-pet-accent)) drop-shadow(0 8px 18px rgba(0,0,0,.45))}',
        '#agarmor-pet-sprite img,#agarmor-pet-sprite svg{width:100%;height:100%;object-fit:contain;pointer-events:none;display:block}',
        '#agarmor-pet-sprite svg{overflow:visible}',
        '@keyframes agPetBob{0%,100%{transform:translateY(0px)}50%{transform:translateY(-8px)}}',
        '@keyframes agPetPop{0%{transform:scale(1)}40%{transform:scale(1.22) rotate(-6deg)}70%{transform:scale(0.95) rotate(4deg)}100%{transform:scale(1) rotate(0)}}',
        '@keyframes agPetBubbleIn{0%{opacity:0;transform:translate(-50%,6px) scale(.9)}100%{opacity:1;transform:translate(-50%,0) scale(1)}}',
        '@keyframes agPetFxFloat{0%{opacity:1;transform:translate(-50%,0) scale(.85)}100%{opacity:0;transform:translate(calc(-50% + var(--dx,0px)),-46px) scale(1.25)}}',
        '#agarmor-pet-bubble{position:absolute;bottom:calc(100% + 10px);left:50%;transform:translate(-50%,0);min-width:108px;max-width:215px;padding:7px 10px;border-radius:12px;background:rgba(12,18,38,.92);border:1px solid var(--ag-pet-accent);box-shadow:0 10px 24px rgba(0,0,0,.5);color:#f0f6ff;font:500 11px/1.38 system-ui,"Segoe UI",sans-serif;text-align:center;word-wrap:break-word;white-space:normal;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .22s ease,visibility .22s ease;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}',
        '#agarmor-pet-bubble.ag-show{opacity:1;visibility:visible;animation:agPetBubbleIn .22s ease}',
        '#agarmor-pet-bubble::after{content:"";position:absolute;top:100%;left:50%;transform:translateX(-50%);border:6px solid transparent;border-top-color:var(--ag-pet-accent)}',
        '#agarmor-pet-bar{position:absolute;top:calc(100% + 4px);left:50%;transform:translateX(-50%);display:flex;gap:3px;padding:3px 4px;border-radius:999px;background:rgba(12,18,38,.88);border:1px solid rgba(147,183,255,.28);box-shadow:0 6px 16px rgba(0,0,0,.4);opacity:0;pointer-events:none;transition:opacity .18s ease;white-space:nowrap;backdrop-filter:blur(6px)}',
        '#agarmor-mini-pet:hover #agarmor-pet-bar,#agarmor-mini-pet.ag-chat-open #agarmor-pet-bar,#agarmor-pet-bar:focus-within{opacity:1;pointer-events:auto}',
        '.ag-pet-btn{border:none;border-radius:999px;padding:2px 6px;background:rgba(147,183,255,.14);color:#e6f0ff;font:600 10px/1.3 system-ui,"Segoe UI",sans-serif;cursor:pointer}',
        '.ag-pet-btn:hover{background:var(--ag-pet-accent);color:#0b1020}',
        '#agarmor-pet-chat{position:absolute;top:calc(100% + 32px);left:50%;transform:translateX(-50%);display:none;gap:4px;padding:4px 5px;border-radius:10px;background:rgba(12,18,38,.94);border:1px solid var(--ag-pet-accent);box-shadow:0 10px 24px rgba(0,0,0,.55);width:196px;z-index:2}',
        '#agarmor-mini-pet.ag-chat-open #agarmor-pet-chat{display:flex}',
        '#agarmor-pet-chat-inp{flex:1;min-width:0;border:none;outline:none;background:rgba(255,255,255,.07);color:#f0f6ff;border-radius:6px;padding:3px 6px;font:500 11px system-ui,"Segoe UI",sans-serif}',
        '#agarmor-pet-chat-send{flex:none;border:none;border-radius:6px;padding:3px 7px;background:var(--ag-pet-accent);color:#0b1020;font:700 10.5px system-ui;cursor:pointer}',
        '.ag-pet-fx{position:absolute;top:10%;left:50%;pointer-events:none;font-size:15px;line-height:1;animation:agPetFxFloat .95s ease-out forwards}',
        '#agarmor-mini-pet .ag-pet-orbit{transform-box:fill-box;transform-origin:center;animation:agPetOrbit 14s linear infinite}',
        '@keyframes agPetOrbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
        '#agarmor-mini-pet .ag-pet-eyes-closed,#agarmor-mini-pet .ag-pet-mouth-smile,#agarmor-mini-pet .ag-pet-mouth-o{opacity:0}',
        '#agarmor-mini-pet .ag-pet-eyes,#agarmor-mini-pet .ag-pet-eyes-closed,#agarmor-mini-pet .ag-pet-mouth,#agarmor-mini-pet .ag-pet-mouth-smile,#agarmor-mini-pet .ag-pet-mouth-o,#agarmor-mini-pet .ag-pet-blush{transition:opacity .14s ease,filter .14s ease}',
        '#agarmor-mini-pet.ag-blink .ag-pet-eyes{opacity:0}',
        '#agarmor-mini-pet.ag-blink .ag-pet-eyes-closed{opacity:1}',
        '#agarmor-mini-pet.ag-smile .ag-pet-mouth-smile{opacity:1}',
        '#agarmor-mini-pet.ag-smile .ag-pet-eyes{opacity:0}',
        '#agarmor-mini-pet.ag-smile .ag-pet-eyes-closed{opacity:1}',
        '#agarmor-mini-pet.ag-smile .ag-pet-mouth{opacity:0}',
        '#agarmor-mini-pet.ag-smile .ag-pet-blush{filter:saturate(1.9) brightness(.9);opacity:.95}',
        '#agarmor-mini-pet.ag-blowing .ag-pet-mouth-o{opacity:1}',
        '#agarmor-mini-pet.ag-blowing .ag-pet-mouth,#agarmor-mini-pet.ag-blowing .ag-pet-mouth-smile{opacity:0}',
        '#ag-pet-qring{position:absolute;right:-7px;bottom:-5px;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-sizing:border-box;font:700 8px/1 system-ui,-apple-system,sans-serif;color:#f2fbff;text-shadow:0 1px 2px rgba(0,0,0,.6);background:conic-gradient(var(--q-color,#7ad7ff) var(--q-pct,100%),rgba(122,215,255,.18) 0);box-shadow:0 2px 8px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.12);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);cursor:pointer;z-index:5}',
        '#ag-pet-qring::before{content:"";position:absolute;inset:3px;border-radius:50%;background:rgba(14,20,34,.86)}',
        '#ag-pet-qring::after{content:attr(data-pct);position:relative;z-index:1;letter-spacing:-.02em}',
        '#ag-pet-qring:not([data-pct])::after{content:"--"}',
        '@keyframes ag-rainbow-border{to{filter:hue-rotate(360deg)}}',
        '#agarmor-pet-bubble.ag-rainbow::before{content:"";position:absolute;inset:-1.5px;border-radius:inherit;padding:1.5px;background:conic-gradient(#ff9bb3,#ffd18a,#b6f2a6,#7ad7ff,#c7a6ff,#ff9bb3);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;opacity:.62;filter:hue-rotate(0deg);animation:ag-rainbow-border 9s linear infinite;pointer-events:none}',
        '#agarmor-mini-pet[data-char="claude_ceo"] #agarmor-pet-sprite{filter:drop-shadow(0 0 9px rgba(244,196,107,.42)) drop-shadow(0 8px 18px rgba(0,0,0,.48))}',
        '#agarmor-mini-pet[data-char="claude_ceo"].ag-smile #agarmor-pet-sprite,#agarmor-mini-pet[data-char="claude_ceo"]:hover #agarmor-pet-sprite{filter:drop-shadow(0 0 15px rgba(255,214,102,.72)) drop-shadow(0 8px 20px rgba(0,0,0,.5))}',
        '#agarmor-mini-pet[data-char="claude_ceo"] #agarmor-pet-bubble{border-color:rgba(244,196,107,.75);box-shadow:0 10px 26px rgba(0,0,0,.55),0 0 14px rgba(244,196,107,.22)}',
        '.ag-pet-soap-bubble{position:absolute;top:52%;left:52%;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.92),rgba(190,235,255,.32) 48%,rgba(194,180,255,.22) 78%,rgba(255,255,255,.65));border:1px solid rgba(255,255,255,.78);box-shadow:inset 0 0 6px rgba(255,255,255,.55),0 2px 8px rgba(142,201,255,.35);animation:agSoapFloat var(--dur,2.8s) ease-out forwards}',
        '@keyframes agSoapFloat{0%{transform:translate(-50%,-50%) scale(.28);opacity:0}12%{opacity:.92}55%{transform:translate(calc(-50% + var(--bx,18px)),calc(-50% - 34px)) scale(1);opacity:.82}86%{transform:translate(calc(-50% + var(--bx2,28px)),calc(-50% - 58px)) scale(1.12);opacity:.58}100%{transform:translate(calc(-50% + var(--bx2,34px)),calc(-50% - 72px)) scale(1.55);opacity:0}}',
        '#agarmor-theme-modal{position:fixed;inset:0;z-index:2147483051;display:none;align-items:center;justify-content:center;background:rgba(6,10,22,.62);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);-webkit-app-region:no-drag}',
        '#agarmor-theme-modal.ag-open{display:flex}',
        '#agarmor-theme-box{width:500px;max-width:92vw;max-height:84vh;overflow:auto;border-radius:16px;padding:16px 18px;background:rgba(15,23,44,.94);border:1px solid rgba(194,180,255,.34);box-shadow:0 20px 50px rgba(0,0,0,.6);color:#ecf2ff;font:12px/1.45 system-ui,"Segoe UI",sans-serif}',
        '#agarmor-theme-box h3{margin:0 0 10px;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:space-between}',
        '.ag-acc-btn{flex:none;padding:3px 7px;border-radius:7px;border:1px solid rgba(147,183,255,.3);background:#1b2a4e;color:#ecf2ff;font:600 10.5px system-ui;cursor:pointer}',
        '.ag-acc-btn.is-on,.ag-acc-btn.primary{background:linear-gradient(135deg,#5a85ff,#8b74ff);border-color:transparent;color:#fff}',
        '#ag-acc-strip{font:600 11px/1.45 system-ui,"Segoe UI",sans-serif;color:#ecf2ff;padding:8px 10px;border-top:1px solid rgba(147,183,255,.18);border-bottom:1px solid rgba(147,183,255,.18);background:rgba(139,116,255,.08);-webkit-app-region:no-drag}',
        '#ag-acc-strip .ag-row{display:flex;align-items:center;gap:5px;margin:3px 0;flex-wrap:wrap}',
        '#ag-acc-strip .ag-bind-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 6px;margin:5px 0}',
        '#ag-acc-strip .ag-bind-cell{display:flex;align-items:center;gap:4px;font-size:10px;color:#cfe0ff}',
        '#ag-acc-strip select{flex:1;min-width:0;background:#1b2a4e;color:#ecf2ff;border:1px solid rgba(147,183,255,.3);border-radius:6px;padding:2px 4px;font:600 10px system-ui}',
        '#ag-acc-active{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#9eb6e0;font-weight:600;font-size:10.5px}',
        '#ag-acc-usage[hidden]{display:none}',
        '#ag-acc-msg{font-size:10px;color:#8fa6cf;min-height:13px;margin-top:3px}',
        ${JSON.stringify(wmCss)},
        ${JSON.stringify(fontCss)},
        ${JSON.stringify(stepsCss)}
      ].join('')
    } catch (e) {}
  }

  const ensureResizeHandles = (show) => {
    try {
      let layer = document.getElementById('agarmor-resize-layer')
      const isWin10 = document.documentElement.dataset.agWin10 === '1'
      if (!show || !RND || !isWin10) { if (layer) layer.remove(); return }
      if (layer) return
      layer = document.createElement('div')
      layer.id = 'agarmor-resize-layer'
      const stopRsz = () => {
        if (!window.__agRszActive) return
        window.__agRszActive = false
        try { console.debug('__AGARMOR_RSZ__:stop') } catch {}
      }
      if (!window.__agRszGlobal) {
        window.__agRszGlobal = 1
        window.addEventListener('blur', stopRsz)
        window.addEventListener('keydown', (e) => { if (e.key === 'Escape') stopRsz() })
      }
      for (const dir of ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se']) {
        const h = document.createElement('div')
        h.className = 'ag-rsz ag-rsz-' + dir
        h.dataset.dir = dir
        h.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return
          e.preventDefault()
          e.stopPropagation()
          try { h.setPointerCapture(e.pointerId) } catch {}
          window.__agRszActive = true
          try { console.debug('__AGARMOR_RSZ__:start:' + dir) } catch {}
        })
        h.addEventListener('pointerup', (e) => {
          try { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId) } catch {}
          stopRsz()
        })
        h.addEventListener('pointercancel', stopRsz)
        h.addEventListener('lostpointercapture', stopRsz)
        layer.appendChild(h)
      }
      document.documentElement.appendChild(layer)
    } catch (e) {}
  }

  const ensureWinFrame = () => {
    try {
      let f = document.getElementById('agarmor-win-frame')
      const maxed = Math.abs(window.outerWidth - screen.availWidth) <= 6 && Math.abs(window.outerHeight - screen.availHeight) <= 6
      if (!RND || maxed) {
        if (f) f.remove()
        ensureResizeHandles(false)
        return
      }
      if (!f) {
        f = document.createElement('div')
        f.id = 'agarmor-win-frame'
        document.documentElement.appendChild(f)
      }
      ensureResizeHandles(true)
    } catch (e) {}
  }

  const ensureWatermark = () => {
    try {
      let w = document.getElementById('agarmor-watermark')
      if (!WM || !LOGO_ON) { if (w) w.remove(); return }
      if (!w) {
        w = document.createElement('div')
        w.id = 'agarmor-watermark'
        document.documentElement.appendChild(w)
      }
      const first = w.firstElementChild
      if (w.dataset.v === String(V) && first && first.tagName === 'IMG') return
      w.textContent = ''
      const img = document.createElement('img')
      img.src = LOGO
      img.alt = ''
      img.draggable = false
      w.appendChild(img)
      w.dataset.v = String(V)
    } catch (e) {}
  }
  ensureStyles()
  ensureWatermark()
  ensureWinFrame()

  const oldOv = document.getElementById('agarmor-helper-overlay')
  if (oldOv) oldOv.remove()

  const clampStepsCard = (card) => {
    try {
      if (!card || !card.dataset.customPos) return
      const r = card.getBoundingClientRect()
      const w = r.width || 268
      const h = r.height || 44
      const curL = parseFloat(card.style.left)
      const curT = parseFloat(card.style.top)
      if (!Number.isFinite(curL) || !Number.isFinite(curT)) return
      const left = Math.max(8, Math.min(curL, Math.max(8, innerWidth - w - 8)))
      const top = Math.max(40, Math.min(curT, Math.max(40, innerHeight - h - 8)))
      card.style.left = Math.round(left) + 'px'
      card.style.top = Math.round(top) + 'px'
      card.style.right = 'auto'
      card.style.bottom = 'auto'
    } catch (e) {}
  }

  const ensureStepsWidget = () => {
    try {
      let card = document.getElementById('agarmor-steps-card')
      if (!STEPS_ON) { if (card) card.remove(); return }
      if (!card) {
        card = document.createElement('div')
        card.id = 'agarmor-steps-card'
        const head = document.createElement('div')
        head.id = 'agarmor-steps-head'
        head.title = 'Drag to move · Double-click to reset position'
        const dot = document.createElement('span')
        dot.id = 'agarmor-steps-dot'
        dot.className = 'ag-dot'
        dot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:linear-gradient(135deg,#7da6ff,#ae9aff,#f2a6c8);flex:0 0 6px'
        const title = document.createElement('span')
        title.id = 'agarmor-steps-title'
        title.textContent = 'Steps'
        const toggleBtn = document.createElement('button')
        toggleBtn.className = 'ag-sbtn'
        toggleBtn.type = 'button'
        toggleBtn.textContent = '▾'
        toggleBtn.title = 'Collapse / Expand'
        const clearBtn = document.createElement('button')
        clearBtn.className = 'ag-sbtn'
        clearBtn.type = 'button'
        clearBtn.textContent = '×'
        clearBtn.title = 'Clear steps'
        const list = document.createElement('ul')
        list.id = 'agarmor-steps-list'
        head.append(dot, title, toggleBtn, clearBtn)
        card.append(head, list)

        const applySavedPos = () => {
          try {
            const raw = localStorage.getItem('agarmor-steps-pos')
            if (!raw) return
            const p = JSON.parse(raw)
            if (p && Number.isFinite(p.left) && Number.isFinite(p.top)) {
              card.dataset.customPos = '1'
              card.style.left = Math.round(p.left) + 'px'
              card.style.top = Math.round(p.top) + 'px'
              card.style.right = 'auto'
              card.style.bottom = 'auto'
              clampStepsCard(card)
            }
          } catch {}
        }

        const toggle = () => {
          const collapsed = card.classList.toggle('ag-collapsed')
          toggleBtn.textContent = collapsed ? '▴' : '▾'
        }
        toggleBtn.onclick = (e) => { e.stopPropagation(); toggle() }
        clearBtn.onclick = (e) => {
          e.stopPropagation()
          card.dataset.dismissedAt = String(window.__agarmorStepsLastTs || Date.now())
          card.classList.remove('ag-show')
          try { fetch(STEPS_URL + '/clear', { method: 'POST' }).catch(() => {}) } catch {}
        }
        head.ondblclick = (e) => {
          if (e.target === clearBtn || e.target === toggleBtn) return
          delete card.dataset.customPos
          card.style.left = ''
          card.style.top = ''
          card.style.right = ''
          card.style.bottom = ''
          try { localStorage.removeItem('agarmor-steps-pos') } catch {}
        }

        let drag = null
        head.addEventListener('pointerdown', (e) => {
          if (e.button !== 0 || e.target === clearBtn || e.target === toggleBtn) return
          const r = card.getBoundingClientRect()
          drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false }
          try { head.setPointerCapture(e.pointerId) } catch {}
        })
        head.addEventListener('pointermove', (e) => {
          if (!drag || e.pointerId !== drag.id) return
          const dx = e.clientX - drag.sx
          const dy = e.clientY - drag.sy
          if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return
          drag.moved = true
          card.classList.add('ag-dragging')
          card.dataset.customPos = '1'
          const r = card.getBoundingClientRect()
          const left = Math.max(8, Math.min(drag.ox + dx, Math.max(8, innerWidth - (r.width || 268) - 8)))
          const top = Math.max(40, Math.min(drag.oy + dy, Math.max(40, innerHeight - (r.height || 44) - 8)))
          card.style.left = Math.round(left) + 'px'
          card.style.top = Math.round(top) + 'px'
          card.style.right = 'auto'
          card.style.bottom = 'auto'
        })
        const endDrag = (e) => {
          if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return
          const wasMoved = drag.moved
          const pid = drag.id
          drag = null
          card.classList.remove('ag-dragging')
          try { if (head.hasPointerCapture(pid)) head.releasePointerCapture(pid) } catch {}
          if (wasMoved) {
            try {
              const l = parseFloat(card.style.left), t = parseFloat(card.style.top)
              if (Number.isFinite(l) && Number.isFinite(t)) localStorage.setItem('agarmor-steps-pos', JSON.stringify({ left: Math.round(l), top: Math.round(t) }))
            } catch {}
          } else if (e && e.type === 'pointerup') {
            toggle()
          }
        }
        head.addEventListener('pointerup', endDrag)
        head.addEventListener('pointercancel', endDrag)
        head.addEventListener('lostpointercapture', endDrag)

        document.documentElement.appendChild(card)
        applySavedPos()
      }
      clampStepsCard(card)
      if (!window.__agarmorStepsPoll) {
        window.__agarmorStepsPoll = 1
        const renderSteps = (data) => {
          const c = document.getElementById('agarmor-steps-card')
          if (!c) return
          const items = Array.isArray(data && data.steps) ? data.steps : []
          const ts = Number((data && data.updatedAt) || 0)
          window.__agarmorStepsLastTs = ts
          const dismissedAt = Number(c.dataset.dismissedAt || 0)
          if (!data || data.enabled === false || !items.length) {
            c.classList.remove('ag-show', 'ag-all-done')
            c.dataset.sig = ''
            delete c.dataset.dismissedAt
            return
          }
          if (dismissedAt && ts <= dismissedAt) {
            c.classList.remove('ag-show')
            return
          }
          const sig = ts + ':' + items.length + ':' + items.map((x) => x.status).join(',')
          if (c.dataset.sig === sig) { c.classList.add('ag-show'); return }
          c.dataset.sig = sig
          const doneN = items.filter((x) => x.status === 'done').length
          const allDone = doneN === items.length && items.length > 0
          c.classList.toggle('ag-all-done', allDone)
          const ttl = document.getElementById('agarmor-steps-title')
          if (ttl) ttl.textContent = allDone ? ('Steps · ' + doneN + '/' + items.length + ' ✓') : ('Steps · ' + doneN + '/' + items.length)
          const ul = document.getElementById('agarmor-steps-list')
          if (ul) {
            ul.textContent = ''
            for (const it of items) {
              const li = document.createElement('li')
              const st = String(it.status || 'pending')
              li.className = 'ag-step-item st-' + st
              const ic = document.createElement('span')
              ic.className = 'ag-step-ic st-' + st
              if (st === 'done') ic.textContent = '✓'
              else if (st === 'failed') ic.textContent = '×'
              else if (st === 'skipped') ic.textContent = '–'
              const tx = document.createElement('span')
              tx.className = 'ag-step-txt'
              tx.textContent = String(it.title || '')
              tx.title = tx.textContent
              li.append(ic, tx)
              ul.appendChild(li)
            }
            ul.scrollTop = ul.scrollHeight
          }
          c.classList.add('ag-show')
        }
        const poll = () => {
          if (document.visibilityState === 'hidden') return
          try {
            fetch(STEPS_URL, { cache: 'no-store' })
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => { if (d) renderSteps(d) })
              .catch(() => {})
          } catch {}
        }
        poll()
        setInterval(poll, 1500)
      }
    } catch (e) {}
  }
  ensureStepsWidget()

  const EXIST = document.getElementById('agarmor-badge')
  if (EXIST && window.__agarmorBadgeV === V) return false
  const d = EXIST || document.createElement('div')
  d.id = 'agarmor-badge'
  d.innerHTML = '<span class="ag-dot"></span><span>${TEXT}</span>'
  d.title = 'AgArmor · Active'
  Object.assign(d.style, {
    position: 'fixed', left: '0px', top: '0px', right: 'auto', bottom: 'auto', zIndex: '2147483001',
  })

  const openModelsModal = () => {
    try {
      let modal = document.getElementById('agarmor-models-modal')
      const MODELS_URL = 'http://127.0.0.1:${Number(port || 50100)}/__agarmor_models'
      if (!modal) {
        modal = document.createElement('div')
        modal.id = 'agarmor-models-modal'
        modal.innerHTML = [
          '<div id="agarmor-models-box">',
          '  <h3><span>Cài đặt Model ngoài (AgArmor)</span><button id="ag-m-close" class="ag-m-btn" type="button">Đóng</button></h3>',
          '  <div class="ag-m-row">',
          '    <div><label class="ag-m-lbl">Mẫu nhanh (Preset)</label><select id="ag-m-preset" class="ag-m-sel">',
          '      <option value="gemini">Google Gemini / Antigravity (Token / API Key)</option>',
          '      <option value="opencode-cli">OpenCode CLI (Chính chủ trên máy)</option>',
          '      <option value="copilot-cli">GitHub Copilot CLI (Chính chủ trên máy)</option>',
          '      <option value="claude-cli">Claude Code CLI (Chính chủ trên máy)</option>',
          '      <option value="openai">OpenAI (api.openai.com)</option>',
          '      <option value="copilot">GitHub Copilot API (api.githubcopilot.com)</option>',
          '      <option value="ghmodels">GitHub Models (models.inference.ai.azure.com)</option>',
          '      <option value="anthropic">Anthropic Claude (api.anthropic.com)</option>',
          '      <option value="ollama">Ollama Local (127.0.0.1:11434)</option>',
          '      <option value="openrouter">OpenRouter (openrouter.ai)</option>',
          '      <option value="custom">Tùy chỉnh (OpenAI-compatible)</option>',
          '    </select></div>',
          '    <div><label class="ag-m-lbl">Tên hiển thị</label><input id="ag-m-name" class="ag-m-inp" placeholder="VD: GPT-4o / Copilot"></div>',
          '  </div>',
          '  <div class="ag-m-row">',
          '    <div><label class="ag-m-lbl">Base URL</label><input id="ag-m-url" class="ag-m-inp" value="https://api.openai.com/v1"></div>',
          '    <div><label class="ag-m-lbl">Model ID (gửi lên API)</label><input id="ag-m-model" class="ag-m-inp" placeholder="VD: gpt-4o"></div>',
          '  </div>',
          '  <div style="margin-bottom:8px"><label class="ag-m-lbl">API Key / GitHub Token</label><div style="display:flex;gap:6px"><input id="ag-m-key" type="password" class="ag-m-inp" placeholder="sk-... hoặc ghu_/github_pat_..."><button id="ag-m-acc-toggle" class="ag-m-btn" type="button" style="white-space:nowrap">+ Thêm Account</button></div></div>',
          '  <div id="ag-m-acc-panel" style="display:none;margin-bottom:8px;padding:9px 10px;border-radius:10px;background:#091024;border:1px solid rgba(147,183,255,.26)">',
          '    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px">',
          '      <span style="font-size:11px;font-weight:700;color:#cfe0ff">Pool nhiều Account (Gemini / Plus / Token)</span>',
          '      <button id="ag-m-g-login" class="ag-m-btn primary" type="button" style="padding:4px 9px;font-size:11px">🔐 Đăng nhập Google (Acc 2)</button>',
          '    </div>',
          '    <div id="ag-m-live-box" style="margin-bottom:8px;padding:7px 9px;border-radius:8px;background:#0d1630;border:1px solid rgba(147,183,255,.2);font-size:11px">',
          '      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">',
          '        <span id="ag-m-live-info" style="color:#b8cdf2">Acc hiện tại: đang dò token...</span>',
          '        <div style="display:flex;gap:4px">',
          '          <button id="ag-m-live-eye" class="ag-m-btn" type="button" style="padding:3px 7px;font-size:10.5px">👁 Xem</button>',
          '          <button id="ag-m-live-copy" class="ag-m-btn" type="button" style="padding:3px 7px;font-size:10.5px">📋 Copy</button>',
          '          <button id="ag-m-live-save" class="ag-m-btn" type="button" style="padding:3px 7px;font-size:10.5px">+ Lưu Acc này</button>',
          '        </div>',
          '      </div>',
          '    </div>',
          '    <div class="ag-m-row">',
          '      <div><label class="ag-m-lbl">Tên Account</label><input id="ag-m-acc-name" class="ag-m-inp" placeholder="VD: Plus-1 (Chính)"></div>',
          '      <div><label class="ag-m-lbl">Provider</label><select id="ag-m-acc-prov" class="ag-m-sel"><option value="gemini">Google Gemini / Antigravity (Plus/Token)</option><option value="openai">OpenAI / Compatible</option><option value="copilot">GitHub Copilot</option><option value="anthropic">Anthropic Claude</option><option value="openrouter">OpenRouter</option></select></div>',
          '    </div>',
          '    <div style="display:flex;gap:6px;margin-bottom:6px"><input id="ag-m-acc-key" type="password" class="ag-m-inp" placeholder="Dán Token / API Key cho account này..."><button id="ag-m-acc-add" class="ag-m-btn primary" type="button" style="white-space:nowrap">+ Lưu Account</button></div>',
          '    <div id="ag-m-acc-list" class="ag-m-list" style="margin:4px 0 0"></div>',
          '  </div>',
          '  <div id="ag-m-picker">',
          '    <input id="ag-m-search" class="ag-m-inp" placeholder="Tìm nhanh model (VD: deepseek, gpt-4o, claude, qwen)...">',
          '    <div id="ag-m-pick-list"></div>',
          '  </div>',
          '  <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px">',
          '    <button id="ag-m-fetch" class="ag-m-btn" type="button">↻ Tự lấy Model</button>',
          '    <button id="ag-m-test" class="ag-m-btn" type="button">⚡ Test Model</button>',
          '    <button id="ag-m-add" class="ag-m-btn" type="button">+ Thêm Model</button>',
          '    <button id="ag-m-save" class="ag-m-btn primary" type="button">Lưu & Áp dụng ngay</button>',
          '  </div>',
          '  <div id="ag-m-msg" style="font-size:11px;color:#8ee8b8;margin-bottom:6px;min-height:15px"></div>',
          '  <div id="ag-m-list" class="ag-m-list"></div>',
          '  <div style="font-size:10.5px;color:#8fa6cf">Mẹo: Nhập Base URL + API Key rồi bấm <b>↻ Tự lấy Model</b> để kéo danh sách model, bấm <b>⚡ Test Model</b> để kiểm tra hoạt động trước khi Lưu.</div>',
          '</div>',
        ].join('')
        document.documentElement.appendChild(modal)

        const PRESETS = {
          gemini: { provider: 'gemini', url: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro (Pool)' },
          'opencode-cli': { provider: 'opencode-cli', url: '(CLI cục bộ: opencode)', model: '', name: 'OpenCode CLI' },
          'copilot-cli': { provider: 'copilot-cli', url: '(CLI cục bộ: copilot)', model: 'gpt-4.1', name: 'Copilot CLI' },
          'claude-cli': { provider: 'claude-cli', url: '(CLI cục bộ: claude)', model: 'claude-sonnet-4-5', name: 'Claude CLI' },
          openai: { provider: 'openai', url: 'https://api.openai.com/v1', model: 'gpt-4o', name: 'GPT-4o (OpenAI)' },
          copilot: { provider: 'copilot', url: 'https://api.githubcopilot.com', model: 'gpt-4o', name: 'GPT-4o (Copilot)' },
          ghmodels: { provider: 'openai', url: 'https://models.inference.ai.azure.com', model: 'gpt-4o', name: 'GPT-4o (GitHub Models)' },
          anthropic: { provider: 'anthropic', url: 'https://api.anthropic.com/v1', model: 'claude-3-7-sonnet-latest', name: 'Claude 3.7 Sonnet' },
          ollama: { provider: 'ollama', url: 'http://127.0.0.1:11434/v1', model: 'qwen2.5-coder:14b', name: 'Qwen 2.5 Coder (Ollama)' },
          openrouter: { provider: 'openai', url: 'https://openrouter.ai/api/v1', model: 'anthropic/claude-3.7-sonnet', name: 'OpenRouter' },
          custom: { provider: 'openai', url: '', model: '', name: '' },
        }
        let stateModels = []
        let stateAccounts = []
        let fetchedModels = []
        const selPreset = modal.querySelector('#ag-m-preset')
        const inpName = modal.querySelector('#ag-m-name')
        const inpUrl = modal.querySelector('#ag-m-url')
        const inpModel = modal.querySelector('#ag-m-model')
        const inpKey = modal.querySelector('#ag-m-key')
        const accPanel = modal.querySelector('#ag-m-acc-panel')
        const accToggle = modal.querySelector('#ag-m-acc-toggle')
        const accName = modal.querySelector('#ag-m-acc-name')
        const accProv = modal.querySelector('#ag-m-acc-prov')
        const accKey = modal.querySelector('#ag-m-acc-key')
        const accListEl = modal.querySelector('#ag-m-acc-list')
        const liveInfoEl = modal.querySelector('#ag-m-live-info')
        const liveEyeBtn = modal.querySelector('#ag-m-live-eye')
        const liveCopyBtn = modal.querySelector('#ag-m-live-copy')
        const liveSaveBtn = modal.querySelector('#ag-m-live-save')
        const gLoginBtn = modal.querySelector('#ag-m-g-login')
        let liveTokenData = { token: '', email: '' }
        let liveShowFull = false

        const renderLiveToken = () => {
          if (!liveTokenData.token) {
            liveInfoEl.textContent = 'Acc hiện tại: chưa bắt được token (gửi 1 tin nhắn bất kỳ rồi mở lại).'
            return
          }
          const t = liveTokenData.token
          const shown = liveShowFull ? t : (t.slice(0, 14) + '...' + t.slice(-6))
          liveInfoEl.textContent = (liveTokenData.email ? ('Acc: ' + liveTokenData.email + ' | ') : 'Token hiện tại: ') + shown
        }
        const loadLiveToken = () => {
          fetch(MODELS_URL + '/current-token', { cache: 'no-store' }).then((r) => r.json()).then((res) => {
            if (res && res.token) liveTokenData = { token: res.token, email: res.email || '' }
            renderLiveToken()
          }).catch(() => renderLiveToken())
        }
        liveEyeBtn.onclick = () => { liveShowFull = !liveShowFull; liveEyeBtn.textContent = liveShowFull ? '🙈 Ẩn' : '👁 Xem'; renderLiveToken() }
        liveCopyBtn.onclick = () => {
          if (!liveTokenData.token) { setMsg('Chưa có token hiện tại để copy!', true); return }
          try { navigator.clipboard.writeText(liveTokenData.token); setMsg('Đã copy token hiện tại!') } catch { setMsg('Không copy được!', true) }
        }
        liveSaveBtn.onclick = () => {
          if (!liveTokenData.token) { setMsg('Chưa bắt được token hiện tại!', true); return }
          const label = liveTokenData.email || ('Antigravity-' + (stateAccounts.length + 1))
          stateAccounts.push({
            id: 'acc-g-' + Date.now().toString(36),
            name: label,
            email: liveTokenData.email || '',
            provider: 'gemini',
            apiKey: liveTokenData.token,
            enabled: true,
          })
          renderAccounts()
          setMsg('Đã thêm "' + label + '" vào Pool (bấm Lưu & Áp dụng ngay để lưu).')
        }
        gLoginBtn.onclick = () => {
          setMsg('Đang mở trang đăng nhập Google trong trình duyệt...')
          fetch(MODELS_URL + '/oauth/start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
            .then((r) => r.json()).then((res) => {
              if (!res.ok || !res.authUrl) { setMsg('Lỗi mở đăng nhập Google: ' + (res.error || ''), true); return }
              try { window.open(res.authUrl, '_blank') } catch {}
              setMsg('Hãy chọn tài khoản Google thứ 2 trên trình duyệt. Đang chờ xác nhận...')
              let n = 0
              const prevCount = stateAccounts.length
              const poll = setInterval(() => {
                n++
                fetch(MODELS_URL, { cache: 'no-store' }).then((r) => r.json()).then((d) => {
                  if (Array.isArray(d.accounts) && d.accounts.length > prevCount) {
                    clearInterval(poll)
                    stateAccounts = d.accounts
                    renderAccounts()
                    setMsg('✓ Đã đăng nhập & thêm tài khoản Google vào Pool!')
                  }
                }).catch(() => {})
                if (n >= 45) clearInterval(poll)
              }, 2000)
            }).catch(() => setMsg('Không kết nối được proxy!', true))
        }
        const msgEl = modal.querySelector('#ag-m-msg')
        const listEl = modal.querySelector('#ag-m-list')
        const pickerEl = modal.querySelector('#ag-m-picker')
        const searchEl = modal.querySelector('#ag-m-search')
        const pickListEl = modal.querySelector('#ag-m-pick-list')

        const renderAccounts = () => {
          accListEl.textContent = ''
          if (!stateAccounts.length) {
            const empty = document.createElement('div')
            empty.style.cssText = 'font-size:10.5px;color:#7f95bd'
            empty.textContent = 'Chưa có account nào trong pool. Thêm nhiều account để chia tải & tự chuyển khi hết quota.'
            accListEl.appendChild(empty)
            return
          }
          stateAccounts.forEach((a, idx) => {
            const row = document.createElement('div')
            row.className = 'ag-m-item'
            const info = document.createElement('div')
            const t = document.createElement('div')
            t.style.fontWeight = '700'
            t.textContent = a.name + ' (' + (a.provider || 'openai') + ')'
            const sub = document.createElement('div')
            sub.className = 'ag-m-item-meta'
            const k = String(a.apiKey || '')
            sub.textContent = 'Token: ' + (k.length > 10 ? k.slice(0, 6) + '...' + k.slice(-4) : '***')
            info.append(t, sub)
            const del = document.createElement('button')
            del.className = 'ag-m-btn'
            del.type = 'button'
            del.textContent = 'Xóa'
            del.onclick = () => { stateAccounts.splice(idx, 1); renderAccounts() }
            row.append(info, del)
            accListEl.appendChild(row)
          })
        }

        accToggle.onclick = () => {
          const open = accPanel.style.display !== 'none'
          accPanel.style.display = open ? 'none' : 'block'
          if (!open) loadLiveToken()
        }
        modal.querySelector('#ag-m-acc-add').onclick = () => {
          const k = accKey.value.trim() || inpKey.value.trim()
          if (!k) { setMsg('Vui lòng nhập Token / API Key cho Account!', true); return }
          const n = accName.value.trim() || ('Account ' + (stateAccounts.length + 1))
          stateAccounts.push({
            id: 'acc-' + Date.now().toString(36) + '-' + (stateAccounts.length + 1),
            name: n,
            provider: accProv.value || 'openai',
            apiKey: k,
            enabled: true,
          })
          accName.value = ''
          accKey.value = ''
          renderAccounts()
          setMsg('Đã thêm "' + n + '" vào Pool (bấm Lưu & Áp dụng ngay để lưu).')
        }

        const setMsg = (txt, isErr = false) => {
          msgEl.style.color = isErr ? '#ff8fa3' : '#8ee8b8'
          msgEl.textContent = txt
        }

        const runTest = (cfgItem, statusEl) => {
          const target = statusEl || msgEl
          if (statusEl) { target.style.color = '#9eb6e0'; target.textContent = 'Đang test...' }
          else setMsg('Đang test kết nối tới ' + (cfgItem.model || '') + '...')
          fetch(MODELS_URL + '/test', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(cfgItem),
          }).then((r) => r.json()).then((res) => {
            if (res.ok) {
              const txt = '✓ Hoạt động (' + (res.latencyMs || 0) + 'ms): ' + (res.reply || 'OK')
              if (statusEl) { target.style.color = '#8ee8b8'; target.textContent = txt } else setMsg(txt)
            } else {
              const txt = '✗ Lỗi' + (res.status ? (' ' + res.status) : '') + ': ' + (res.error || 'Không phản hồi')
              if (statusEl) { target.style.color = '#ff8fa3'; target.textContent = txt } else setMsg(txt, true)
            }
          }).catch(() => {
            if (statusEl) { target.style.color = '#ff8fa3'; target.textContent = '✗ Không kết nối được proxy' }
            else setMsg('Không kết nối được proxy!', true)
          })
        }

        const renderPicker = () => {
          const q = (searchEl.value || '').trim().toLowerCase()
          const hits = q ? fetchedModels.filter((x) => x.id.toLowerCase().includes(q) || (x.name || '').toLowerCase().includes(q)) : fetchedModels
          pickListEl.textContent = ''
          if (!hits.length) {
            const none = document.createElement('div')
            none.style.cssText = 'font-size:11px;color:#7e93bc;padding:4px'
            none.textContent = 'Không tìm thấy model phù hợp.'
            pickListEl.appendChild(none)
            return
          }
          hits.slice(0, 120).forEach((item) => {
            const b = document.createElement('button')
            b.type = 'button'
            b.className = 'ag-m-pick-opt'
            b.textContent = item.id + (item.name && item.name !== item.id ? (' · ' + item.name) : '')
            b.onclick = () => {
              inpModel.value = item.id
              if (!inpName.value.trim() || fetchedModels.some((x) => x.name === inpName.value.trim() || x.id === inpName.value.trim())) {
                inpName.value = item.name || item.id
              }
              setMsg('Đã chọn: ' + item.id)
            }
            pickListEl.appendChild(b)
          })
        }

        searchEl.oninput = renderPicker

        const renderList = () => {
          listEl.textContent = ''
          if (!stateModels.length) {
            const empty = document.createElement('div')
            empty.style.cssText = 'font-size:11px;color:#7e93bc;padding:6px 0'
            empty.textContent = 'Chưa có model tùy chỉnh nào.'
            listEl.appendChild(empty)
            return
          }
          stateModels.forEach((m, idx) => {
            const row = document.createElement('div')
            row.className = 'ag-m-item'
            const info = document.createElement('div')
            info.style.flex = '1'
            const t = document.createElement('div')
            t.style.fontWeight = '600'
            t.textContent = (m.displayName || m.id) + ' [' + (m.provider || 'openai') + ']'
            const sub = document.createElement('div')
            sub.className = 'ag-m-item-meta'
            sub.textContent = (m.model || m.id) + ' · ' + (m.baseUrl || '')
            const st = document.createElement('div')
            st.style.cssText = 'font-size:10.5px;margin-top:2px'
            info.append(t, sub, st)
            const actions = document.createElement('div')
            actions.style.cssText = 'display:flex;gap:5px;flex-shrink:0'
            const tst = document.createElement('button')
            tst.className = 'ag-m-btn'
            tst.type = 'button'
            tst.textContent = 'Test'
            tst.onclick = () => runTest({ provider: m.provider, baseUrl: m.baseUrl, apiKey: m.apiKey, model: m.model || m.id }, st)
            const del = document.createElement('button')
            del.className = 'ag-m-btn'
            del.type = 'button'
            del.textContent = 'Xóa'
            del.onclick = () => { stateModels.splice(idx, 1); renderList() }
            actions.append(tst, del)
            row.append(info, actions)
            listEl.appendChild(row)
          })
        }

        selPreset.onchange = () => {
          const p = PRESETS[selPreset.value] || PRESETS.custom
          inpUrl.value = p.url
          inpModel.value = p.model
          inpName.value = p.name
        }
        modal.querySelector('#ag-m-close').onclick = () => modal.classList.remove('ag-open')
        modal.onclick = (ev) => { if (ev.target === modal) modal.classList.remove('ag-open') }
        modal.querySelector('#ag-m-fetch').onclick = () => {
          const p = PRESETS[selPreset.value] || PRESETS.custom
          setMsg('Đang lấy danh sách model từ ' + (inpUrl.value.trim() || p.url) + '...')
          fetch(MODELS_URL + '/fetch', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ provider: p.provider, baseUrl: inpUrl.value.trim(), apiKey: inpKey.value.trim() }),
          }).then((r) => r.json()).then((res) => {
            if (!res.ok) { setMsg('Lỗi lấy model: ' + (res.error || 'Thất bại'), true); return }
            fetchedModels = Array.isArray(res.models) ? res.models : []
            pickerEl.classList.add('ag-show')
            searchEl.value = ''
            renderPicker()
            setMsg('Đã tải ' + fetchedModels.length + ' model! Gõ tên vào ô tìm kiếm hoặc kéo chọn bên dưới.')
          }).catch(() => setMsg('Không kết nối được proxy!', true))
        }
        modal.querySelector('#ag-m-test').onclick = () => {
          const mod = inpModel.value.trim()
          if (!mod) { setMsg('Vui lòng nhập hoặc chọn Model ID trước khi Test!', true); return }
          const p = PRESETS[selPreset.value] || PRESETS.custom
          runTest({ provider: p.provider, baseUrl: inpUrl.value.trim(), apiKey: inpKey.value.trim(), model: mod })
        }
        modal.querySelector('#ag-m-add').onclick = () => {
          const mod = inpModel.value.trim()
          if (!mod) { setMsg('Vui lòng nhập Model ID!', true); return }
          const p = PRESETS[selPreset.value] || PRESETS.custom
          const id = mod.replace(/[^a-zA-Z0-9._-]/g, '-')
          stateModels.push({
            id,
            displayName: inpName.value.trim() || mod,
            provider: p.provider,
            baseUrl: inpUrl.value.trim(),
            apiKey: inpKey.value.trim(),
            model: mod,
          })
          renderList()
          setMsg('Đã thêm vào danh sách (nhớ bấm Lưu & Áp dụng ngay).')
        }
        modal.querySelector('#ag-m-save').onclick = () => {
          setMsg('Đang lưu...')
          fetch(MODELS_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ enabled: true, accounts: stateAccounts, models: stateModels }),
          }).then((r) => r.json()).then((res) => {
            if (res.ok) setMsg('Đã lưu ' + (res.models?.length || 0) + ' model & ' + (res.accounts?.length || 0) + ' account!')
            else setMsg('Lưu thất bại!', true)
          }).catch(() => setMsg('Không kết nối được proxy!', true))
        }
        modal.__load = () => {
          msgEl.textContent = ''
          fetch(MODELS_URL, { cache: 'no-store' }).then((r) => r.json()).then((res) => {
            stateModels = Array.isArray(res.models) ? res.models : []
            stateAccounts = Array.isArray(res.accounts) ? res.accounts : []
            renderAccounts()
            renderList()
            loadLiveToken()
          }).catch(() => { stateModels = []; stateAccounts = []; renderAccounts(); renderList() })
        }
      }
      modal.classList.add('ag-open')
      if (typeof modal.__load === 'function') modal.__load()
    } catch (e) {}
  }

  const THEME_URL = 'http://127.0.0.1:${Number(port || 50100)}/__agarmor_theme'
  const PET_ICONS = { cat: '🐱', fox: '🦊', ghost: '👻', bot: '🤖', star: '✨', bunny: '🐰', shiba: '🐕', panda: '🐼' }
  const PET_SVGS = {
    oxygen: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g class="ag-pet-orbit" fill="none" stroke="#8ec9ff" stroke-width="2"><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(-22 32 32)"/><circle cx="57" cy="22" r="3" fill="#8ec9ff" stroke="none"/><circle cx="7" cy="42" r="2" fill="#8ec9ff" stroke="none"/></g><circle cx="32" cy="32" r="17" fill="#3B79B8"/><ellipse cx="26" cy="23" rx="6" ry="4" fill="#ffffff" opacity="0.35" transform="rotate(-20 26 23)"/><circle cx="11" cy="10" r="2" fill="none" stroke="#8ec9ff" stroke-width="1.5"/><circle cx="16" cy="6.5" r="1.4" fill="#8ec9ff"/><g class="ag-pet-blush" opacity="0.8"><ellipse cx="20.5" cy="35.5" rx="3.2" ry="1.9" fill="#ff9eb5"/><ellipse cx="43.5" cy="35.5" rx="3.2" ry="1.9" fill="#ff9eb5"/></g><g class="ag-pet-eyes"><circle cx="26" cy="30" r="2.6" fill="#10283d"/><circle cx="38" cy="30" r="2.6" fill="#10283d"/><circle cx="26.9" cy="29.1" r="0.9" fill="#ffffff"/><circle cx="38.9" cy="29.1" r="0.9" fill="#ffffff"/></g><g class="ag-pet-eyes-closed" opacity="0" fill="none" stroke="#10283d" stroke-width="2" stroke-linecap="round"><path d="M22.5 31 Q26 27.5 29.5 31"/><path d="M34.5 31 Q38 27.5 41.5 31"/></g><path class="ag-pet-mouth" d="M29 37 Q32 39 35 37" fill="none" stroke="#10283d" stroke-width="1.8" stroke-linecap="round"/><path class="ag-pet-mouth-smile" d="M27 36 Q32 44 37 36 Q32 38.5 27 36 Z" fill="#10283d" opacity="0"/><circle class="ag-pet-mouth-o" cx="32" cy="38" r="2.4" fill="none" stroke="#10283d" stroke-width="1.8" opacity="0"/></svg>',
    carbon: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g class="ag-pet-orbit" fill="none" stroke="#5a85ff" stroke-width="2"><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(24 32 32)"/><circle cx="57" cy="43" r="3" fill="#5a85ff" stroke="none"/><circle cx="7" cy="21" r="2" fill="#5a85ff" stroke="none"/></g><circle cx="32" cy="32" r="17" fill="#e8c56b"/><ellipse cx="26" cy="23" rx="6" ry="4" fill="#ffffff" opacity="0.4" transform="rotate(-20 26 23)"/><g stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"><path d="M45 7 L52 15 L45 25 L38 15 Z" fill="#5a85ff"/><path d="M38 15 H52 M45 7 L42 15 L45 25 M45 7 L48 15" fill="none" stroke-width="1"/></g><path d="M14 9 L15 12 L18 13 L15 14 L14 17 L13 14 L10 13 L13 12 Z" fill="#ffffff" opacity="0.9"/><g class="ag-pet-blush" opacity="0.85"><ellipse cx="20.5" cy="35.5" rx="3.2" ry="1.9" fill="#ff8fa3"/><ellipse cx="43.5" cy="35.5" rx="3.2" ry="1.9" fill="#ff8fa3"/></g><g class="ag-pet-eyes"><circle cx="26" cy="30" r="2.6" fill="#4a3410"/><circle cx="38" cy="30" r="2.6" fill="#4a3410"/><circle cx="26.9" cy="29.1" r="0.9" fill="#ffffff"/><circle cx="38.9" cy="29.1" r="0.9" fill="#ffffff"/></g><g class="ag-pet-eyes-closed" opacity="0" fill="none" stroke="#4a3410" stroke-width="2" stroke-linecap="round"><path d="M22.5 31 Q26 27.5 29.5 31"/><path d="M34.5 31 Q38 27.5 41.5 31"/></g><path class="ag-pet-mouth" d="M29 37 Q32 39 35 37" fill="none" stroke="#4a3410" stroke-width="1.8" stroke-linecap="round"/><path class="ag-pet-mouth-smile" d="M27 36 Q32 44 37 36 Q32 38.5 27 36 Z" fill="#4a3410" opacity="0"/><circle class="ag-pet-mouth-o" cx="32" cy="38" r="2.4" fill="none" stroke="#4a3410" stroke-width="1.8" opacity="0"/></svg>',
    neon: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g class="ag-pet-orbit" fill="none" stroke="#b48eff" stroke-width="2"><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(-18 32 32)"/><circle cx="58" cy="24" r="3" fill="#b48eff" stroke="none"/><circle cx="6" cy="40" r="2" fill="#b48eff" stroke="none"/></g><circle cx="32" cy="32" r="17" fill="#ff6e8e"/><ellipse cx="26" cy="23" rx="6" ry="4" fill="#ffffff" opacity="0.4" transform="rotate(-20 26 23)"/><path d="M44 8 C45 13 47 15 52 16 C47 17 45 19 44 24 C43 19 41 17 36 16 C41 15 43 13 44 8 Z" fill="#ffd666" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/><circle cx="14" cy="12" r="1.6" fill="#b48eff"/><path d="M11 18 L11.8 20.2 L14 21 L11.8 21.8 L11 24 L10.2 21.8 L8 21 L10.2 20.2 Z" fill="#ffffff" opacity="0.9"/><g class="ag-pet-blush" opacity="0.85"><ellipse cx="20.5" cy="35.5" rx="3.2" ry="1.9" fill="#ffb3c2"/><ellipse cx="43.5" cy="35.5" rx="3.2" ry="1.9" fill="#ffb3c2"/></g><g class="ag-pet-eyes"><circle cx="26" cy="30" r="2.6" fill="#3d0f22"/><circle cx="38" cy="30" r="2.6" fill="#3d0f22"/><circle cx="26.9" cy="29.1" r="0.9" fill="#ffffff"/><circle cx="38.9" cy="29.1" r="0.9" fill="#ffffff"/></g><g class="ag-pet-eyes-closed" opacity="0" fill="none" stroke="#3d0f22" stroke-width="2" stroke-linecap="round"><path d="M22.5 31 Q26 27.5 29.5 31"/><path d="M34.5 31 Q38 27.5 41.5 31"/></g><path class="ag-pet-mouth" d="M29 37 Q32 39 35 37" fill="none" stroke="#3d0f22" stroke-width="1.8" stroke-linecap="round"/><path class="ag-pet-mouth-smile" d="M27 36 Q32 44 37 36 Q32 38.5 27 36 Z" fill="#3d0f22" opacity="0"/><circle class="ag-pet-mouth-o" cx="32" cy="38" r="2.4" fill="none" stroke="#3d0f22" stroke-width="1.8" opacity="0"/></svg>',
    helium: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g class="ag-pet-orbit" fill="none" stroke="#ffd666" stroke-width="2"><ellipse cx="32" cy="32" rx="27" ry="11" transform="rotate(18 32 32)"/><circle cx="58" cy="40" r="3" fill="#ffd666" stroke="none"/><circle cx="6" cy="24" r="2" fill="#ffd666" stroke="none"/></g><circle cx="32" cy="32" r="17" fill="#7ad7ff"/><ellipse cx="26" cy="23" rx="6" ry="4" fill="#ffffff" opacity="0.45" transform="rotate(-20 26 23)"/><path d="M28 46 L36 46 L32 53 Z" fill="#ffd666" stroke="#e0a800" stroke-width="1.2" stroke-linejoin="round"/><path d="M32 53 C28 55 35 57 31 59 C29 60 30 62 32 62" fill="none" stroke="#ffd666" stroke-width="1.6" stroke-linecap="round"/><circle cx="13" cy="10" r="2" fill="none" stroke="#7ad7ff" stroke-width="1.5"/><circle cx="51" cy="10" r="1.5" fill="#ffd666"/><g class="ag-pet-blush" opacity="0.85"><ellipse cx="20.5" cy="35.5" rx="3.2" ry="1.9" fill="#ff9eb5"/><ellipse cx="43.5" cy="35.5" rx="3.2" ry="1.9" fill="#ff9eb5"/></g><g class="ag-pet-eyes"><circle cx="26" cy="30" r="2.6" fill="#173f57"/><circle cx="38" cy="30" r="2.6" fill="#173f57"/><circle cx="26.9" cy="29.1" r="0.9" fill="#ffffff"/><circle cx="38.9" cy="29.1" r="0.9" fill="#ffffff"/></g><g class="ag-pet-eyes-closed" opacity="0" fill="none" stroke="#173f57" stroke-width="2" stroke-linecap="round"><path d="M22.5 31 Q26 27.5 29.5 31"/><path d="M34.5 31 Q38 27.5 41.5 31"/></g><path class="ag-pet-mouth" d="M29 37 Q32 39 35 37" fill="none" stroke="#173f57" stroke-width="1.8" stroke-linecap="round"/><path class="ag-pet-mouth-smile" d="M27 36 Q32 44 37 36 Q32 38.5 27 36 Z" fill="#173f57" opacity="0"/><circle class="ag-pet-mouth-o" cx="32" cy="38" r="2.4" fill="none" stroke="#173f57" stroke-width="1.8" opacity="0"/></svg>',
    claude: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g class="ag-pet-orbit"><ellipse cx="32" cy="33" rx="27" ry="10" fill="none" stroke="#ffb08a" stroke-width="2.4" transform="rotate(-16 32 33)"/><circle cx="56.5" cy="24" r="3.2" fill="#f4a261" stroke="#ffe8d6" stroke-width="1"/><circle cx="7.5" cy="42" r="2" fill="#ffe8d6"/><path d="M12 17 L12.9 20.1 L16 21 L12.9 21.9 L12 25 L11.1 21.9 L8 21 L11.1 20.1 Z" fill="#f4a261"/></g><path d="M22 43 Q32 39.5 42 43 L45.5 55.5 Q46 59.5 42 59.5 L22 59.5 Q18 59.5 18.5 55.5 Z" fill="#d97757"/><ellipse cx="32" cy="52" rx="7.5" ry="6.5" fill="#ffe8d6"/><path d="M26 44.5 Q32 48 38 44.5 Q36.5 47.5 32 47.5 Q27.5 47.5 26 44.5Z" fill="#ffe8d6"/><circle cx="32" cy="51" r="1.6" fill="#f4a261"/><ellipse cx="18.5" cy="50" rx="3" ry="5" fill="#d97757" transform="rotate(24 18.5 50)"/><ellipse cx="45.5" cy="50" rx="3" ry="5" fill="#d97757" transform="rotate(-24 45.5 50)"/><circle cx="17" cy="54" r="2.2" fill="#ffe8d6"/><circle cx="47" cy="54" r="2.2" fill="#ffe8d6"/><ellipse cx="25" cy="59.8" rx="4.5" ry="2" fill="#a85a44"/><ellipse cx="39" cy="59.8" rx="4.5" ry="2" fill="#a85a44"/><circle cx="32" cy="27" r="19" fill="#d97757"/><circle cx="17" cy="12" r="5.5" fill="#d97757"/><circle cx="47" cy="12" r="5.5" fill="#d97757"/><ellipse cx="15.5" cy="33" rx="4" ry="9" fill="#d97757"/><ellipse cx="48.5" cy="33" rx="4" ry="9" fill="#d97757"/><path d="M32 8.5 Q33 3.5 38 5 Q34.5 6.5 34 9.5Z" fill="#d97757"/><ellipse cx="32" cy="29" rx="13" ry="12" fill="#ffe8d6"/><path d="M19 25.5 C19.5 16 24.5 11 32 11 C39.5 11 44.5 16 45 25.5 C42.5 21 39.5 24 36.5 20.5 C34 24 30.5 20.5 27.5 23.8 C24.8 20.8 21.5 22 19 25.5Z" fill="#d97757"/><path d="M21 16.5 Q24 12.5 28 11.8" fill="none" stroke="#ffe8d6" stroke-width="2" stroke-linecap="round" opacity="0.75"/><g><ellipse cx="14.8" cy="11" rx="3.2" ry="1.9" fill="#f4a261" transform="rotate(-28 14.8 11)"/><ellipse cx="19.4" cy="11" rx="3.2" ry="1.9" fill="#f4a261" transform="rotate(28 19.4 11)"/><circle cx="17.1" cy="11.5" r="1.6" fill="#ffe8d6"/></g><path d="M47 6.5 C47.7 9.8 50.2 12.3 53.5 13 C50.2 13.7 47.7 16.2 47 19.5 C46.3 16.2 43.8 13.7 40.5 13 C43.8 12.3 46.3 9.8 47 6.5Z" fill="#f4a261" stroke="#ffe8d6" stroke-width="0.8"/><g class="ag-pet-eyes"><path d="M23.5 27.8 Q26.5 26.8 29.5 27.8" fill="none" stroke="#b85c3f" stroke-width="1.2" stroke-linecap="round"/><path d="M34.5 27.8 Q37.5 26.8 40.5 27.8" fill="none" stroke="#b85c3f" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="26.5" cy="31" rx="1.9" ry="2.9" fill="#40261a"/><ellipse cx="37.5" cy="31" rx="1.9" ry="2.9" fill="#40261a"/><circle cx="27.1" cy="30" r="0.8" fill="#ffffff"/><circle cx="38.1" cy="30" r="0.8" fill="#ffffff"/><circle cx="25.9" cy="32.2" r="0.45" fill="#ffffff"/><circle cx="36.9" cy="32.2" r="0.45" fill="#ffffff"/></g><g class="ag-pet-eyes-closed" opacity="0"><path d="M23.5 31 Q26.5 27.8 29.5 31" fill="none" stroke="#40261a" stroke-width="1.9" stroke-linecap="round"/><path d="M34.5 31 Q37.5 27.8 40.5 31" fill="none" stroke="#40261a" stroke-width="1.9" stroke-linecap="round"/></g><ellipse class="ag-pet-blush" cx="22.5" cy="35.5" rx="3" ry="1.7" fill="#f4a261" opacity="0.65" transform="rotate(-8 22.5 35.5)"/><ellipse class="ag-pet-blush" cx="41.5" cy="35.5" rx="3" ry="1.7" fill="#f4a261" opacity="0.65" transform="rotate(8 41.5 35.5)"/><path class="ag-pet-mouth" d="M29.6 36.6 Q32 38.2 34.4 36.6" fill="none" stroke="#8a4b2d" stroke-width="1.4" stroke-linecap="round"/><path class="ag-pet-mouth-smile" opacity="0" d="M28.2 35.6 Q32 41.4 35.8 35.6 Q32 37.3 28.2 35.6Z" fill="#7c3f2a"/><circle class="ag-pet-mouth-o" opacity="0" cx="32" cy="37.6" r="1.8" fill="#7c3f2a"/></svg>',
    claude_ceo: '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g class="ag-pet-orbit"><ellipse cx="32" cy="32" rx="27" ry="10.5" fill="none" stroke="#f4c46b" stroke-width="2" transform="rotate(-16 32 32)"/><circle cx="56.5" cy="23" r="3" fill="#ffd666" stroke="#f8fafc" stroke-width="1"/><circle cx="7.5" cy="41" r="2" fill="#f4c46b"/><path d="M11 15 L11.9 18.1 L15 19 L11.9 19.9 L11 23 L10.1 19.9 L7 19 L10.1 18.1 Z" fill="#ffd666"/></g><path d="M21 43 Q32 39.5 43 43 L46 57 Q46.5 60.5 43 60.5 L21 60.5 Q17.5 60.5 18 57 Z" fill="#1f2430"/><rect x="29" y="37" width="6" height="7" rx="2.5" fill="#ffe8d6"/><rect x="29" y="37" width="6" height="3" rx="1.5" fill="#f5c39a" opacity="0.8"/><ellipse cx="18.5" cy="51" rx="3" ry="5" fill="#1f2430" transform="rotate(20 18.5 51)"/><ellipse cx="45.5" cy="51" rx="3" ry="5" fill="#1f2430" transform="rotate(-20 45.5 51)"/><circle cx="17" cy="56.5" r="2.2" fill="#ffe8d6"/><circle cx="47" cy="56.5" r="2.2" fill="#ffe8d6"/><ellipse cx="24.5" cy="60.8" rx="4.6" ry="1.9" fill="#0f1219"/><ellipse cx="39.5" cy="60.8" rx="4.6" ry="1.9" fill="#0f1219"/><circle cx="32" cy="26" r="18.5" fill="#d97757"/><circle cx="16" cy="11.5" r="5.5" fill="#d97757"/><circle cx="48" cy="11.5" r="5.5" fill="#d97757"/><ellipse cx="15.8" cy="32" rx="3.8" ry="8" fill="#d97757"/><ellipse cx="48.2" cy="32" rx="3.8" ry="8" fill="#d97757"/><path d="M33 10 Q34 4 39 5 Q35.5 6.5 35 10.5 Z" fill="#d97757"/><ellipse cx="32" cy="28.5" rx="13.5" ry="12.5" fill="#ffe8d6"/><path d="M18.8 26 C19.2 16.5 24.2 11.5 32 11.5 C39.8 11.5 44.8 16.5 45.2 26 C42.8 21.8 39.5 24.2 36.8 20.8 C34.2 24.2 30.8 20.5 27.8 23.8 C25.2 20.8 21.2 22.2 18.8 26 Z" fill="#d97757"/><path d="M21.5 17 Q24.5 13 28.5 12.2" fill="none" stroke="#ffe8d6" stroke-width="2" stroke-linecap="round" opacity="0.75"/><g transform="rotate(-12 25 9)"><path d="M18 11 L19 5 L22.5 8.2 L25 4.2 L27.5 8.2 L31 5 L32 11 Z" fill="#ffd666" stroke="#f4c46b" stroke-width="0.9" stroke-linejoin="round"/><rect x="18.8" y="10.2" width="12.4" height="2.2" rx="1" fill="#ffd666" stroke="#f4c46b" stroke-width="0.6"/><circle cx="25" cy="8.6" r="1.1" fill="#d97757"/><circle cx="20.8" cy="9.3" r="0.8" fill="#1f2430"/><circle cx="29.2" cy="9.3" r="0.8" fill="#1f2430"/></g><path d="M47 4 L47.8 6.7 L50.5 7.5 L47.8 8.3 L47 11 L46.2 8.3 L43.5 7.5 L46.2 6.7 Z" fill="#ffd666"/><path d="M26.5 42.5 L37.5 42.5 L35 60.5 L29 60.5 Z" fill="#f8fafc"/><path d="M27.5 41.5 L32 46.5 L29 47.2 L26.2 43.8 Z" fill="#f8fafc" stroke="#cfd8e3" stroke-width="0.6" stroke-linejoin="round"/><path d="M36.5 41.5 L32 46.5 L35 47.2 L37.8 43.8 Z" fill="#f8fafc" stroke="#cfd8e3" stroke-width="0.6" stroke-linejoin="round"/><path d="M30.9 50.2 L33.1 50.2 L34.2 57.8 L32 60.2 L29.8 57.8 Z" fill="#d97757"/><path d="M30.3 46.8 L33.7 46.8 L33.1 50.2 L30.9 50.2 Z" fill="#d97757" stroke="#c2613f" stroke-width="0.5" stroke-linejoin="round"/><circle cx="32" cy="53.5" r="0.7" fill="#ffe8d6" opacity="0.85"/><circle cx="32" cy="56.5" r="0.6" fill="#ffe8d6" opacity="0.85"/><path d="M39.5 53 L44 54.8 L39.8 56.8 Z" fill="#ffd666"/><path d="M22.6 24.6 Q26 23.4 29.4 24.9" fill="none" stroke="#a84f35" stroke-width="1.3" stroke-linecap="round"/><path d="M34.6 24.9 Q38 23.4 41.4 24.6" fill="none" stroke="#a84f35" stroke-width="1.3" stroke-linecap="round"/><ellipse class="ag-pet-blush" cx="23.8" cy="36.5" rx="2.1" ry="1.3" fill="#f4a261" opacity="0.65"/><ellipse class="ag-pet-blush" cx="40.2" cy="36.5" rx="2.1" ry="1.3" fill="#f4a261" opacity="0.65"/><g class="ag-pet-eyes"><ellipse cx="26" cy="31.3" rx="1.8" ry="2.7" fill="#40261a"/><ellipse cx="38" cy="31.3" rx="1.8" ry="2.7" fill="#40261a"/><circle cx="26.7" cy="30.3" r="0.85" fill="#ffffff"/><circle cx="38.7" cy="30.3" r="0.85" fill="#ffffff"/><circle cx="25.4" cy="32.4" r="0.45" fill="#ffffff"/><circle cx="37.4" cy="32.4" r="0.45" fill="#ffffff"/></g><g class="ag-pet-eyes-closed" opacity="0" fill="none" stroke="#40261a" stroke-width="1.9" stroke-linecap="round"><path d="M22.8 31.3 Q26 28.2 29.2 31.3"/><path d="M34.8 31.3 Q38 28.2 41.2 31.3"/></g><path d="M32.2 34.2 Q33 35.2 32.2 36" fill="none" stroke="#e8a87c" stroke-width="1" stroke-linecap="round"/><path class="ag-pet-mouth" d="M29.7 37.4 Q32 38.9 34.3 37.4" fill="none" stroke="#8a4b2d" stroke-width="1.4" stroke-linecap="round"/><path class="ag-pet-mouth-smile" opacity="0" d="M28.4 36.9 Q32 40.2 35.6 36.9 Q32 38.4 28.4 36.9 Z" fill="#7c3f2a"/><circle class="ag-pet-mouth-o" opacity="0" cx="32" cy="38.2" r="1.8" fill="#7c3f2a"/><g fill="none" stroke="#f4c46b" stroke-width="1.7"><circle cx="26" cy="31" r="5.6"/><circle cx="38" cy="31" r="5.6"/><path d="M31.6 30.4 Q32 29.4 32.4 30.4" stroke-linecap="round"/><path d="M20.4 29.5 L17.8 27.8 M43.6 29.5 L46.2 27.8" stroke-width="1.4" stroke-linecap="round"/></g><path d="M23.2 28.2 L24.6 31.4 M35.2 28.2 L36.6 31.4" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/></svg>',
  }
  const PET_HANDOFF_LINES = {
    toClaude: ['Đập tay nào! Claude-chan lên sóng đây~', 'Chuyển ca cho Claude-chan lo tiếp nhé!', 'High-five! Tới lượt Claude-chan tỏa sáng!'],
    toGemini: ['Biến hình! Gemini-chan vào trận đây~', 'Triệu hồi nguyên tố Gemini-chan nha!', 'Đổi gió sang Gemini-chan siêu tốc nhé!'],
    quotaLow: ['Pin còn dưới 25% rồi, giữ sức xíu nha~', 'Quota hơi mỏng rồi, tiết kiệm chút nhé!', 'Sắp cạn năng lượng rồi, nghỉ tay chút nha~'],
    quotaOk: ['Năng lượng tràn đầy, quẩy tới bến luôn!', 'Quota khỏe re, chiến tiếp thôi nào~', 'Pin còn nhiều lắm, cứ thoải mái nha!'],
  }
  const playPetSfx = (kind) => {
    try {
      if (localStorage.getItem('agarmor-pet-sfx') === '0') return
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      const ctx = playPetSfx._ctx || (playPetSfx._ctx = new AC())
      if (ctx.state === 'suspended') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}) }
      const t0 = ctx.currentTime + 0.01
      const table = {
        pat: { dur: 0.22, notes: [659.25, 783.99] },
        feed: { dur: 0.30, notes: [440.00, 554.37, 659.25] },
        bubble: { dur: 0.18, notes: [880.00, 1174.66] },
        switch: { dur: 0.20, notes: [523.25, 622.25] },
        greet: { dur: 0.35, notes: [523.25, 659.25, 783.99, 1046.50] },
      }
      const cfg = table[kind] || table.pat
      const step = cfg.notes.length > 1 ? Math.min(0.09, cfg.dur * 0.28) : 0
      cfg.notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        const start = t0 + i * step
        const dur = Math.max(0.18, Math.min(0.35, cfg.dur - i * step * 0.35))
        const peak = Math.min(0.055, Math.max(0.025, 0.045 - i * 0.004))
        osc.type = i % 2 ? 'triangle' : 'sine'
        osc.frequency.setValueAtTime(freq, start)
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.025)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
        osc.connect(gain); gain.connect(ctx.destination)
        osc.start(start); osc.stop(start + dur + 0.02)
      })
    } catch (e) {}
  }
  const PET_NAMES = {
    oxygen: 'Oxygen-chan (O)', carbon: 'Carbon-chan (C)', neon: 'Neon-chan (Ne)', helium: 'Helium-chan (He)', claude: 'Claude-chan', claude_ceo: 'Tổng tài Claude', auto: 'Auto (Gemini/Claude)',
    bunny: 'Thỏ nhỏ', shiba: 'Shiba', panda: 'Gấu trúc', cat: 'Mèo nhỏ', fox: 'Cáo nhỏ', ghost: 'Ma nhỏ', bot: 'Robot mini', star: 'Sao lấp lánh',
  }
  const PET_ACCENTS = {
    oxygen: '#8ec9ff', carbon: '#e8c56b', neon: '#ff6e8e', helium: '#7ad7ff', claude: '#d97757', claude_ceo: '#f4c46b',
    bunny: '#ffb3c8', shiba: '#ffbd69', panda: '#b8e0d2', cat: '#c2b4ff', fox: '#ff9e7a', ghost: '#a6c4ff', bot: '#7ee8fa', star: '#ffd666',
  }
  const PET_LINES = {
    pat: ['Hehe, sướng quá! 😊', 'Ê ê, xoa tiếp đi! 🥰', 'Đầu mình mềm lắm á! ✨', 'Ui da, dễ chịu ghê! 💖', 'Xoa nữa đi, thích quá! 😻'],
    feed: ['Ngon quá đi mất! 😋', 'Cho thêm nữa nha! 🍓', 'Yum yum, tuyệt vời! 🍰', 'Bụng no căng rồi! 🥰', 'Món này mình mê lắm! 🧁'],
    idle: ['Chơi với mình đi mà 🥺', 'Buồn quá à... 😿', 'Sao bỏ mình một mình? 💔', 'Hứ, dỗi đó nha! 😤', 'Nhìn mình đi này! 👀✨'],
    greet: ['Chào bạn thân yêu! 👋💖', 'Hi hi, lâu mới gặp! 😊', 'Mình nhớ bạn lắm! 🥰', 'Đến chơi vui quá! 🎉', 'Chào chủ nhân nè! ✨'],
    bubble: ['Phù... bong bóng bay lên nè! 🫧', 'Chạm thử coi nó nổ bốp không~ ✨', 'Một quả tròn xoe tặng bạn đó! 🫧', 'Ủa bong bóng bay cao quá trời~ ☁️', 'Thổi nữa nè, lấp lánh ghê chưa! 🫧'],
    sleepy: ['Oáp... mắt díp lại xíu rồi nè~ 🥱', 'Đợi bạn mà mơ màng luôn á... 💤', 'Chớp mắt cái rồi tỉnh liền nè~ 🌙', 'Hơi buồn ngủ xíu thôi, vẫn trực nha~ 😪', 'Gục đầu nghỉ một tí cho ngoan nè~ 💤'],
  }
  const PET_CHAR_LINES = {
    claude_ceo: {
      pat: ['Hmph, ai cho em xoa đầu Tổng tài? ...Xoa thêm cái nữa đi.', 'Tóc anh rối rồi đấy, nhưng mà tay em ấm nên tạm tha.', 'Đừng có tưởng anh thích... chẳng qua là ngại từ chối thôi.'],
      feed: ['Cà phê em pha à? Hơi ngọt... nhưng mà hợp khẩu vị anh.', 'Bánh này anh ăn hết nhé, em cấm được nhịn đói đấy.', 'Ngoan lắm, thưởng em ngồi cạnh bàn anh thêm mười phút.'],
      idle: ['Này, bỏ qua Tổng tài ngồi đây là phạt hôn đấy nhé.', 'Anh rảnh quá rồi, em mau quay lại dỗ anh làm việc đi.', 'Cổ phiếu lên không bằng em liếc anh một cái đâu.'],
      greet: ['Chào em, cả công ty này là của anh, còn anh là của em.', 'Tới đúng giờ lắm, hôm nay em chỉ cần ngoan thôi.', 'Ngồi xuống đi, có chuyện gì cứ để Tổng tài lo hết.'],
      bubble: ['Bận ký hợp đồng trăm tỷ lắm... phù, bong bóng to chưa!', 'Đừng có nhìn, anh đang kiểm tra... áp suất khí quyển thôi.', 'Xì, vỡ rồi! Em đền anh cái bong bóng khác mau lên.'],
    },
  }

  const playIntroFx = (mode) => {
    try {
      if (!mode || mode === 'none' || window.__agIntroPlayed) return
      window.__agIntroPlayed = 1
      const old = document.getElementById('agarmor-intro-fx')
      if (old) old.remove()
      const fx = document.createElement('div')
      fx.id = 'agarmor-intro-fx'
      if (mode === 'draw') {
        fx.innerHTML = '<svg viewBox="0 0 320 180" width="320" height="180" fill="none" stroke="rgba(166,196,255,0.9)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M160 22 L198 62 L182 118 L138 118 L122 62 Z"/>' +
          '<path d="M132 58 L126 30 L149 46"/>' +
          '<path d="M188 58 L194 30 L171 46"/>' +
          '<path d="M110 144 Q160 112 210 144"/>' +
          '<path d="M84 96 Q160 12 236 96" stroke="rgba(242,166,200,0.75)"/>' +
          '</svg>'
      }
      document.documentElement.appendChild(fx)
      setTimeout(() => { try { fx.remove() } catch {} }, 1900)
    } catch (e) {}
  }

  const ensureMiniPet = (t) => {
    try {
      const readStats = () => {
        try {
          const s = JSON.parse(localStorage.getItem('agarmor-pet-stats') || 'null')
          if (s && Number.isFinite(s.hunger) && Number.isFinite(s.affection)) return s
        } catch {}
        return { hunger: 75, affection: 60, ts: Date.now() }
      }
      const saveStats = (s) => {
        s.hunger = Math.max(0, Math.min(100, Math.round(s.hunger)))
        s.affection = Math.max(0, Math.min(100, Math.round(s.affection)))
        s.ts = Date.now()
        try { localStorage.setItem('agarmor-pet-stats', JSON.stringify(s)) } catch {}
      }
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
      const linePool = (kind) => {
        const p = document.getElementById('agarmor-mini-pet')
        const ch = p?.dataset?.char || ''
        if (PET_CHAR_LINES[ch] && PET_CHAR_LINES[ch][kind]) return PET_CHAR_LINES[ch][kind]
        return PET_LINES[kind] || PET_LINES.idle
      }
      let pet = document.getElementById('agarmor-mini-pet')
      if (!pet) {
        pet = document.createElement('div')
        pet.id = 'agarmor-mini-pet'
        const bubble = document.createElement('div')
        bubble.id = 'agarmor-pet-bubble'
        bubble.className = 'ag-rainbow'
        const sprite = document.createElement('div')
        sprite.id = 'agarmor-pet-sprite'
        const qring = document.createElement('div')
        qring.id = 'ag-pet-qring'
        qring.title = 'Quota còn lại (bấm để xem chi tiết)'
        const bar = document.createElement('div')
        bar.id = 'agarmor-pet-bar'
        bar.innerHTML = '<button class="ag-pet-btn" data-act="pat" type="button" title="Xoa đầu">🖐</button>' +
          '<button class="ag-pet-btn" data-act="feed" type="button" title="Cho ăn">🍰</button>' +
          '<button class="ag-pet-btn" data-act="bubble" type="button" title="Thổi bong bóng">🫧</button>' +
          '<button class="ag-pet-btn" data-act="chat" type="button" title="Chat">💬</button>' +
          '<button class="ag-pet-btn" data-act="sfx" type="button" title="Bật/tắt chuông gió">🔔</button>'
        const chatBox = document.createElement('div')
        chatBox.id = 'agarmor-pet-chat'
        chatBox.innerHTML = '<input id="agarmor-pet-chat-inp" type="text" maxlength="160" placeholder="Nói chuyện với pet...">' +
          '<button id="agarmor-pet-chat-send" type="button">Gửi</button>'
        pet.appendChild(bubble)
        pet.appendChild(sprite)
        pet.appendChild(qring)
        pet.appendChild(bar)
        pet.appendChild(chatBox)

        try {
          const saved = JSON.parse(localStorage.getItem('agarmor-pet-pos') || 'null')
          if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
            pet.style.left = saved.left + 'px'
            pet.style.top = saved.top + 'px'
            pet.style.right = 'auto'
            pet.style.bottom = 'auto'
          }
        } catch {}

        let bubbleTimer = null
        let happyTimer = null
        let smileTimer = null
        let blowTimer = null
        const flashSmile = (ms = 1600) => {
          pet.classList.add('ag-smile')
          if (smileTimer) clearTimeout(smileTimer)
          smileTimer = setTimeout(() => pet.classList.remove('ag-smile'), ms)
        }
        const doBlink = () => {
          if (!pet.classList.contains('ag-on') || pet.classList.contains('ag-smile')) return
          pet.classList.add('ag-blink')
          setTimeout(() => {
            pet.classList.remove('ag-blink')
            if (Math.random() < 0.28) {
              setTimeout(() => {
                pet.classList.add('ag-blink')
                setTimeout(() => pet.classList.remove('ag-blink'), 150)
              }, 140)
            }
          }, 170)
        }
        const scheduleBlink = () => {
          const wait = 3200 + Math.floor(Math.random() * 3200)
          setTimeout(() => { doBlink(); scheduleBlink() }, wait)
        }
        scheduleBlink()
        const blowBubbles = (withLine = false) => {
          pet.classList.remove('ag-smile')
          pet.classList.add('ag-blowing')
          if (blowTimer) clearTimeout(blowTimer)
          const count = 2 + Math.floor(Math.random() * 3)
          for (let i = 0; i < count; i++) {
            const b = document.createElement('span')
            const szb = 9 + Math.floor(Math.random() * 11)
            const dx = (Math.random() < 0.5 ? 1 : -1) * (8 + Math.floor(Math.random() * 20))
            b.className = 'ag-pet-soap-bubble'
            b.style.width = szb + 'px'
            b.style.height = szb + 'px'
            b.style.setProperty('--bx', dx + 'px')
            b.style.setProperty('--bx2', Math.round(dx * 1.65) + 'px')
            b.style.setProperty('--dur', (2.3 + Math.random() * 1.1).toFixed(2) + 's')
            b.style.animationDelay = (i * 0.28) + 's'
            pet.appendChild(b)
            setTimeout(() => { try { b.remove() } catch {} }, 3800)
          }
          if (withLine) sayBubble(pick(linePool('bubble')), 4200)
          playPetSfx('bubble')
          blowTimer = setTimeout(() => pet.classList.remove('ag-blowing'), 1450)
        }
        setInterval(() => {
          if (!pet.classList.contains('ag-on') || pet.classList.contains('ag-drag') || pet.classList.contains('ag-chat-open')) return
          if (Math.random() < 0.65) blowBubbles(false)
          else { doBlink(); flashSmile(1400) }
        }, 21000)
        const sayBubble = (text, ms = 4800) => {
          bubble.textContent = String(text || '')
          bubble.classList.remove('ag-show')
          void bubble.offsetWidth
          bubble.classList.add('ag-show')
          if (bubbleTimer) clearTimeout(bubbleTimer)
          if (ms > 0) bubbleTimer = setTimeout(() => bubble.classList.remove('ag-show'), ms)
        }
        const spawnFx = (glyph, count = 3) => {
          for (let i = 0; i < count; i++) {
            const fx = document.createElement('span')
            fx.className = 'ag-pet-fx'
            fx.textContent = glyph
            fx.style.setProperty('--dx', ((Math.random() - 0.5) * 48).toFixed(0) + 'px')
            fx.style.animationDelay = (i * 0.08) + 's'
            pet.appendChild(fx)
            setTimeout(() => { try { fx.remove() } catch {} }, 1100)
          }
        }
        const bounce = (happy = true) => {
          try {
            sprite.animate(
              [{ transform: 'scale(1)' }, { transform: 'scale(1.2) rotate(-6deg)' }, { transform: 'scale(0.95) rotate(5deg)' }, { transform: 'scale(1)' }],
              { duration: 380 }
            )
          } catch {}
          if (happy) {
            pet.classList.add('ag-happy')
            if (happyTimer) clearTimeout(happyTimer)
            happyTimer = setTimeout(() => pet.classList.remove('ag-happy'), 1200)
          }
        }
        const doPat = () => {
          const st = readStats()
          st.affection += 6
          saveStats(st)
          bounce(true)
          flashSmile(1800)
          playPetSfx('pat')
          spawnFx('💖', 3)
          sayBubble(pick(linePool('pat')) + ' (♥' + st.affection + ')')
        }
        const doFeed = () => {
          const st = readStats()
          st.hunger += 20
          st.affection += 4
          saveStats(st)
          bounce(true)
          flashSmile(1800)
          playPetSfx('feed')
          spawnFx(pick(['🍰', '🍓', '🧁', '✨']), 3)
          sayBubble(pick(linePool('feed')) + ' (🍖' + st.hunger + ')')
        }
        const sendChat = () => {
          const inp = chatBox.querySelector('#agarmor-pet-chat-inp')
          const msg = String(inp?.value || '').trim()
          if (!msg) return
          inp.value = ''
          const st = readStats()
          st.affection += 2
          saveStats(st)
          bounce(true)
          sayBubble('Đang suy nghĩ... 💭', 0)
          const chKey = pet.dataset.char || 'cat'
          const chName = PET_NAMES[chKey] || 'bé pet'
          const mood = st.hunger < 30 ? 'hơi đói và làm nũng' : (st.affection > 70 ? 'rất yêu quý chủ nhân' : 'vui vẻ')
          fetch(THEME_URL + '/pet-chat', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ character: chName, message: msg, mood, hunger: st.hunger, affection: st.affection }),
          }).then((r) => r.json()).then((res) => {
            if (res && res.reply) sayBubble(res.reply, 7500)
            else sayBubble(pick(PET_LINES.idle), 4800)
          }).catch(() => sayBubble('Mạng hơi lag, xoa đầu mình đi nha 🥺', 4800))
        }

        pet.addEventListener('click', (e) => {
          const btn = e.target && e.target.closest ? e.target.closest('.ag-pet-btn') : null
          if (!btn) return
          e.stopPropagation()
          const act = btn.dataset.act
          if (act === 'pat') doPat()
          else if (act === 'feed') doFeed()
          else if (act === 'bubble') blowBubbles(true)
          else if (act === 'sfx') {
            const on = localStorage.getItem('agarmor-pet-sfx') === '0'
            try { localStorage.setItem('agarmor-pet-sfx', on ? '1' : '0') } catch {}
            btn.textContent = on ? '🔔' : '🔇'
            if (on) playPetSfx('greet')
            sayBubble(on ? 'Đã bật chuông gió nhẹ~' : 'Đã tắt âm thanh pet.', 2600)
          }
          else if (act === 'chat') {
            pet.classList.toggle('ag-chat-open')
            if (pet.classList.contains('ag-chat-open')) {
              setTimeout(() => { try { chatBox.querySelector('#agarmor-pet-chat-inp').focus() } catch {} }, 40)
            }
          }
        })
        chatBox.addEventListener('pointerdown', (e) => e.stopPropagation())
        chatBox.querySelector('#agarmor-pet-chat-send').addEventListener('click', (e) => { e.stopPropagation(); sendChat() })
        chatBox.querySelector('#agarmor-pet-chat-inp').addEventListener('keydown', (e) => {
          e.stopPropagation()
          if (e.key === 'Enter') sendChat()
          if (e.key === 'Escape') pet.classList.remove('ag-chat-open')
        })

        let drag = null
        let rubLastX = 0, rubScore = 0, rubAt = 0
        sprite.addEventListener('pointermove', (e) => {
          if (drag) return
          const now = Date.now()
          if (now - rubAt < 65) return
          const dx = Math.abs(e.clientX - rubLastX)
          rubLastX = e.clientX
          rubAt = now
          if (dx > 8 && dx < 60) {
            rubScore += 1
            if (rubScore >= 4) { rubScore = 0; doPat() }
          }
        })
        sprite.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return
          const r = pet.getBoundingClientRect()
          drag = { x: e.clientX, y: e.clientY, l: r.left, t: r.top, moved: false }
          pet.classList.add('ag-drag')
          try { sprite.setPointerCapture(e.pointerId) } catch {}
        })
        sprite.addEventListener('pointermove', (e) => {
          if (!drag) return
          const dx = e.clientX - drag.x, dy = e.clientY - drag.y
          if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true
          const nl = Math.max(4, Math.min(innerWidth - 44, drag.l + dx))
          const nt = Math.max(4, Math.min(innerHeight - 44, drag.t + dy))
          pet.style.left = Math.round(nl) + 'px'
          pet.style.top = Math.round(nt) + 'px'
          pet.style.right = 'auto'
          pet.style.bottom = 'auto'
        })
        const endDrag = () => {
          if (!drag) return
          const wasMoved = drag.moved
          drag = null
          pet.classList.remove('ag-drag')
          if (wasMoved) {
            const r = pet.getBoundingClientRect()
            try { localStorage.setItem('agarmor-pet-pos', JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })) } catch {}
          } else {
            doPat()
          }
        }
        sprite.addEventListener('pointerup', endDrag)
        sprite.addEventListener('pointercancel', endDrag)

        const qringClick = () => {
          const pct = Number(qring.dataset.rawPct)
          if (!Number.isFinite(pct)) { sayBubble('Đang cập nhật quota từ tài khoản... ⏳', 3600); refreshQuota(); return }
          const msg = pct < 25 ? pick(PET_HANDOFF_LINES.quotaLow) : (pct >= 60 ? pick(PET_HANDOFF_LINES.quotaOk) : 'Quota hiện ở mức ' + pct + '% nha.')
          sayBubble('Quota còn ' + pct + '% · ' + msg, 5200)
        }
        qring.addEventListener('click', (e) => { e.stopPropagation(); qringClick() })
        const refreshQuota = () => {
          try {
            fetch(THEME_URL.replace('/__agarmor_theme', '/__agarmor_models/usage'), { cache: 'no-store' })
              .then((r) => r.json()).then((res) => {
                const list = Array.isArray(res?.accounts) ? res.accounts : []
                const hit = list.find((a) => a && Number.isFinite(Number(a.minRemainingPct ?? a.remainingPct)))
                const pct = hit ? Math.max(0, Math.min(100, Math.round(Number(hit.minRemainingPct ?? hit.remainingPct)))) : NaN
                if (!Number.isFinite(pct)) return
                qring.dataset.rawPct = String(pct)
                qring.dataset.pct = pct + '%'
                qring.style.setProperty('--q-pct', pct + '%')
                qring.style.setProperty('--q-color', pct < 25 ? '#ff6e8e' : (pct < 60 ? '#ffd666' : '#7ae582'))
                qring.title = 'Quota còn ' + pct + '% (bấm để xem chi tiết)'
              }).catch(() => {})
          } catch {}
        }
        setTimeout(refreshQuota, 2500)
        setInterval(refreshQuota, 90000)
        const detectModelPet = () => {
          try {
            const btn = document.querySelector('[data-testid*="model"], button[aria-haspopup="menu"], .model-selector')
            const txt = String(btn?.textContent || '').toLowerCase()
            if (/claude|sonnet|opus/.test(txt)) return 'claude'
            if (/carbon/.test(txt)) return 'carbon'
            if (/neon/.test(txt)) return 'neon'
            if (/helium/.test(txt)) return 'helium'
            if (/oxygen|gemini|hydrogen/.test(txt)) return 'oxygen'
          } catch {}
          return 'oxygen'
        }
        const applySprite = (chKey) => {
          const sp = pet.querySelector('#agarmor-pet-sprite')
          pet.style.setProperty('--ag-pet-accent', PET_ACCENTS[chKey] || '#8ec9ff')
          pet.dataset.char = chKey
          sp.textContent = ''
          if (PET_SVGS[chKey]) sp.innerHTML = PET_SVGS[chKey]
          else sp.textContent = PET_ICONS[chKey] || '🐱'
        }
        setInterval(() => {
          if (!pet.classList.contains('ag-on') || pet.dataset.autoMode !== '1') return
          const nextCh = detectModelPet()
          if (nextCh && nextCh !== pet.dataset.char) {
            const wasClaude = pet.dataset.char === 'claude' || pet.dataset.char === 'claude_ceo'
            const isClaude = nextCh === 'claude' || nextCh === 'claude_ceo'
            applySprite(nextCh)
            bounce(true); flashSmile(1800); playPetSfx('switch')
            if (isClaude && !wasClaude) sayBubble(pick(PET_HANDOFF_LINES.toClaude), 4800)
            else if (!isClaude && wasClaude) sayBubble(pick(PET_HANDOFF_LINES.toGemini), 4800)
          }
        }, 4000)
        setTimeout(() => { if (pet.classList.contains('ag-on')) { flashSmile(2000); playPetSfx('greet'); sayBubble(pick(linePool('greet')), 4500) } }, 1400)
        setInterval(() => {
          if (!pet.classList.contains('ag-on') || pet.classList.contains('ag-chat-open')) return
          const st = readStats()
          if (st.hunger > 0) { st.hunger -= 2; saveStats(st) }
          if (st.hunger < 30) sayBubble('Bụng mình đói meo rồi... cho mình ăn đi 🥺🍰', 5500)
          else if (Math.random() < 0.3) { doBlink(); sayBubble(pick(linePool('sleepy')), 4800) }
          else if (Math.random() < 0.3) blowBubbles(true)
          else sayBubble(pick(linePool('idle')), 4800)
        }, 55000)

        document.documentElement.appendChild(pet)
      }
      if (!t || !t.enabled || !t.petEnabled) { pet.classList.remove('ag-on'); return }
      const sprite = pet.querySelector('#agarmor-pet-sprite')
      const sz = Math.max(44, Math.min(180, Number(t.petSize || 76)))
      const rawCh = t.petChar || 'auto'
      const ch = rawCh === 'auto' ? 'oxygen' : rawCh
      pet.dataset.autoMode = rawCh === 'auto' ? '1' : '0'
      pet.style.width = sz + 'px'
      pet.style.height = sz + 'px'
      pet.style.setProperty('--ag-pet-accent', PET_ACCENTS[ch] || '#8ec9ff')
      pet.dataset.char = ch
      sprite.style.fontSize = Math.round(sz * 0.68) + 'px'
      const sig = (t.petMode || 'builtin') + ':' + (t.petFile || '') + ':' + rawCh
      if (pet.dataset.sig !== sig) {
        pet.dataset.sig = sig
        sprite.textContent = ''
        if (t.petMode === 'file' && t.petFile) {
          const img = document.createElement('img')
          img.src = THEME_URL + '/media/' + encodeURIComponent(t.petFile) + '?v=' + Date.now()
          sprite.appendChild(img)
        } else if (PET_SVGS[ch]) {
          sprite.innerHTML = PET_SVGS[ch]
        } else {
          sprite.textContent = PET_ICONS[ch] || '🐱'
        }
      }
      pet.classList.add('ag-on')
    } catch (e) {}
  }

  const applyCustomTheme = (t) => {
    try {
      let bg = document.getElementById('agarmor-custom-bg')
      if (!bg) {
        bg = document.createElement('div')
        bg.id = 'agarmor-custom-bg'
        const hostEl = document.body || document.documentElement
        hostEl.insertBefore(bg, hostEl.firstChild)
      }
      if (!t || !t.enabled || t.bgType === 'none' || !t.bgFile) {
        delete document.documentElement.dataset.agCustomBg
        bg.classList.remove('ag-on')
        bg.textContent = ''
        bg.dataset.sig = ''
      } else {
        document.documentElement.dataset.agCustomBg = '1'
        const sig = t.bgType + ':' + t.bgFile
        if (bg.dataset.sig !== sig) {
          bg.dataset.sig = sig
          bg.textContent = ''
          const src = THEME_URL + '/media/' + encodeURIComponent(t.bgFile) + '?v=' + Date.now()
          if (t.bgType === 'video') {
            const v = document.createElement('video')
            v.src = src; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true
            bg.appendChild(v)
          } else {
            const img = document.createElement('img')
            img.src = src
            bg.appendChild(img)
          }
        }
        const media = bg.firstElementChild
        if (media) {
          media.style.opacity = String(Math.max(0.05, Math.min(1, Number(t.opacity ?? 0.45))))
          media.style.filter = 'blur(' + Math.max(0, Math.min(24, Number(t.blur ?? 2))) + 'px)'
        }
        bg.classList.add('ag-on')
      }
      ensureMiniPet(t)
      if (t && t.enabled) playIntroFx(t.introEffect || 'draw')
    } catch (e) {}
  }

  const openThemeModal = () => {
    try {
      let modal = document.getElementById('agarmor-theme-modal')
      if (!modal) {
        modal = document.createElement('div')
        modal.id = 'agarmor-theme-modal'
        modal.innerHTML = [
          '<div id="agarmor-theme-box">',
          '  <h3><span>Giao diện, Hình nền động & Pet mini</span><button id="ag-t-close" class="ag-m-btn" type="button">Đóng</button></h3>',
          '  <label style="display:flex;align-items:center;gap:8px;margin-bottom:10px;cursor:pointer"><input id="ag-t-on" type="checkbox"> <b>Bật giao diện tùy chỉnh</b></label>',
          '  <div class="ag-m-row">',
          '    <div><label class="ag-m-lbl">Chọn ảnh nền / video động (PNG/JPG/GIF/MP4/WebM)</label><input id="ag-t-bgfile" type="file" accept="image/*,video/mp4,video/webm" class="ag-m-inp"></div>',
          '    <div><label class="ag-m-lbl">Hiệu ứng mở đầu</label><select id="ag-t-intro" class="ag-m-sel"><option value="draw">Vẽ nét nhân vật xuất hiện</option><option value="fade">Mờ dần nhẹ</option><option value="none">Tắt hiệu ứng</option></select></div>',
          '  </div>',
          '  <div class="ag-m-row">',
          '    <div><label class="ag-m-lbl">Độ rõ nền (<span id="ag-t-opv">0.35</span>)</label><input id="ag-t-op" type="range" min="0.05" max="1" step="0.05" style="width:100%"></div>',
          '    <div><label class="ag-m-lbl">Độ mờ kính Blur (<span id="ag-t-blv">2</span>px)</label><input id="ag-t-bl" type="range" min="0" max="20" step="1" style="width:100%"></div>',
          '  </div>',
          '  <hr style="border:none;border-top:1px solid rgba(147,183,255,.16);margin:10px 0">',
          '  <label style="display:flex;align-items:center;gap:8px;margin-bottom:8px;cursor:pointer"><input id="ag-t-peton" type="checkbox"> <b>Bật Pet nhân vật nhỏ mini (kéo thả được)</b></label>',
          '  <div class="ag-m-row">',
          '    <div><label class="ag-m-lbl">Nhân vật có sẵn (Element & Pet)</label><select id="ag-t-petchar" class="ag-m-sel"><option value="auto">🔄 Auto (tự đổi Gemini-chan / Claude-chan)</option><option value="oxygen">🫧 Oxygen-chan (O)</option><option value="carbon">💎 Carbon-chan (C)</option><option value="neon">✨ Neon-chan (Ne)</option><option value="helium">🎈 Helium-chan (He)</option><option value="claude">🎀 Claude-chan</option><option value="claude_ceo">👑 Tổng tài Claude</option><option value="bunny">🐰 Thỏ nhỏ</option><option value="shiba">🐕 Shiba</option><option value="panda">🐼 Gấu trúc</option><option value="cat">🐱 Mèo</option><option value="fox">🦊 Cáo</option><option value="ghost">👻 Ma nhỏ</option><option value="bot">🤖 Robot</option><option value="star">✨ Sao lấp lánh</option></select></div>',
          '    <div><label class="ag-m-lbl">Hoặc tải ảnh/GIF Pet riêng</label><input id="ag-t-petfile" type="file" accept="image/png,image/gif,image/webp,image/jpeg" class="ag-m-inp"></div>',
          '  </div>',
          '  <div style="margin-bottom:8px"><label class="ag-m-lbl">Kích thước Pet (<span id="ag-t-szv">72</span>px)</label><input id="ag-t-sz" type="range" min="40" max="160" step="4" style="width:100%"></div>',
          '  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">',
          '    <button id="ag-t-save" class="ag-m-btn primary" type="button">Lưu & Áp dụng ngay</button>',
          '    <button id="ag-t-replay" class="ag-m-btn" type="button">▶ Xem thử hiệu ứng mở</button>',
          '    <button id="ag-t-clearbg" class="ag-m-btn" type="button">Gỡ hình nền</button>',
          '  </div>',
          '  <div id="ag-t-msg" style="font-size:11px;color:#8ee8b8;margin-top:8px;min-height:15px"></div>',
          '</div>',
        ].join('')
        document.documentElement.appendChild(modal)
        const el = (id) => modal.querySelector('#' + id)
        const setMsg = (m, err = false) => { el('ag-t-msg').style.color = err ? '#ff8fa3' : '#8ee8b8'; el('ag-t-msg').textContent = m }
        let cur = {}
        const syncUi = () => {
          el('ag-t-on').checked = Boolean(cur.enabled)
          el('ag-t-intro').value = cur.introEffect || 'draw'
          el('ag-t-op').value = String(cur.opacity ?? 0.35); el('ag-t-opv').textContent = String(cur.opacity ?? 0.35)
          el('ag-t-bl').value = String(cur.blur ?? 2); el('ag-t-blv').textContent = String(cur.blur ?? 2)
          el('ag-t-peton').checked = Boolean(cur.petEnabled)
          el('ag-t-petchar').value = cur.petChar || 'cat'
          el('ag-t-sz').value = String(cur.petSize ?? 72); el('ag-t-szv').textContent = String(cur.petSize ?? 72)
        }
        el('ag-t-op').oninput = () => { el('ag-t-opv').textContent = el('ag-t-op').value }
        el('ag-t-bl').oninput = () => { el('ag-t-blv').textContent = el('ag-t-bl').value }
        el('ag-t-sz').oninput = () => { el('ag-t-szv').textContent = el('ag-t-sz').value }
        el('ag-t-close').onclick = () => modal.classList.remove('ag-open')
        modal.onclick = (ev) => { if (ev.target === modal) modal.classList.remove('ag-open') }
        const uploadFile = (role, file) => {
          if (!file) return
          setMsg('Đang tải tệp lên...')
          const reader = new FileReader()
          reader.onload = () => {
            fetch(THEME_URL + '/upload', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ role, filename: file.name, dataBase64: reader.result }),
            }).then((r) => r.json()).then((res) => {
              if (!res.ok) { setMsg('Lỗi tải tệp: ' + (res.error || ''), true); return }
              cur = res.theme || cur
              syncUi()
              applyCustomTheme(cur)
              setMsg('Đã áp dụng: ' + file.name)
            }).catch(() => setMsg('Không kết nối được proxy!', true))
          }
          reader.readAsDataURL(file)
        }
        el('ag-t-bgfile').onchange = (e) => uploadFile('bg', e.target.files?.[0])
        el('ag-t-petfile').onchange = (e) => uploadFile('pet', e.target.files?.[0])
        el('ag-t-clearbg').onclick = () => { cur.bgType = 'none'; cur.bgFile = ''; applyCustomTheme(cur); setMsg('Đã gỡ hình nền (nhớ bấm Lưu).') }
        el('ag-t-replay').onclick = () => { window.__agIntroPlayed = 0; playIntroFx(el('ag-t-intro').value) }
        el('ag-t-save').onclick = () => {
          const next = {
            ...cur,
            enabled: el('ag-t-on').checked,
            introEffect: el('ag-t-intro').value,
            opacity: Number(el('ag-t-op').value),
            blur: Number(el('ag-t-bl').value),
            petEnabled: el('ag-t-peton').checked,
            petChar: el('ag-t-petchar').value,
            petMode: cur.petFile && el('ag-t-petchar').dataset.changed !== '1' ? cur.petMode : 'builtin',
            petSize: Number(el('ag-t-sz').value),
          }
          el('ag-t-petchar').dataset.changed = ''
          setMsg('Đang lưu...')
          fetch(THEME_URL, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(next),
          }).then((r) => r.json()).then((res) => {
            if (!res.ok) { setMsg('Lưu thất bại!', true); return }
            cur = res.theme || next
            applyCustomTheme(cur)
            setMsg('Đã lưu & áp dụng ngay!')
          }).catch(() => setMsg('Không kết nối được proxy!', true))
        }
        el('ag-t-petchar').onchange = () => { el('ag-t-petchar').dataset.changed = '1' }
        modal.__load = () => {
          setMsg('')
          fetch(THEME_URL, { cache: 'no-store' }).then((r) => r.json()).then((res) => {
            cur = res.theme || {}
            syncUi()
          }).catch(() => {})
        }
      }
      modal.classList.add('ag-open')
      if (typeof modal.__load === 'function') modal.__load()
    } catch (e) {}
  }

  try {
    if (!window.__agThemeBoot) {
      window.__agThemeBoot = 1
      try {
        const cached = JSON.parse(localStorage.getItem('agarmor-theme-cache') || 'null')
        if (cached && cached.enabled) applyCustomTheme(cached)
      } catch {}
      let tries = 0
      const syncThemeBoot = () => {
        fetch(THEME_URL, { cache: 'no-store' }).then((r) => r.json()).then((res) => {
          if (res && res.theme) {
            try { localStorage.setItem('agarmor-theme-cache', JSON.stringify(res.theme)) } catch {}
            applyCustomTheme(res.theme)
          }
        }).catch(() => {
          if (++tries < 15) setTimeout(syncThemeBoot, 2000)
        })
      }
      syncThemeBoot()
    }
  } catch (e) {}

  d.onclick = () => { try { window.open(REPO_URL, '_blank') } catch (e) {} }
  if (!d.isConnected) document.documentElement.appendChild(d)
  window.__agarmorBadgeV = V
  try { d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }) } catch (e) {}

  // Remove old floating account pill; mount compact Account + Model->Account strip inside native Model dropdown
  document.getElementById('ag-acc-wrap')?.remove()
  const MODELS_API = 'http://127.0.0.1:${Number(port || 50100)}/__agarmor_models'
  const apiGet = (p) => fetch(MODELS_API + p, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}))
  const apiPost = (p, b) => fetch(MODELS_API + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json()).catch(() => ({}))

  let strip = document.getElementById('ag-acc-strip')
  if (!strip) {
    strip = document.createElement('div')
    strip.id = 'ag-acc-strip'
    strip.innerHTML = [
      '<div class="ag-row">',
      '  <span>◆ Gemini</span>',
      '  <span id="ag-acc-active">Auto</span>',
      '  <button id="ag-acc-auto" class="ag-acc-btn" type="button" title="Tự xoay vòng acc">Auto</button>',
      '  <button id="ag-acc-usage-btn" class="ag-acc-btn" type="button">Usage</button>',
      '  <button id="ag-acc-add-g" class="ag-acc-btn primary" type="button">+ Acc</button>',
      '  <button id="ag-acc-cfg" class="ag-acc-btn" type="button" title="Mở cài đặt Model & Pool">⚙</button>',
      '</div>',
      '<div class="ag-bind-grid">',
      '  <label class="ag-bind-cell"><span>Carbon</span><select data-model="carbon"></select></label>',
      '  <label class="ag-bind-cell"><span>Helium</span><select data-model="helium"></select></label>',
      '  <label class="ag-bind-cell"><span>Hydrogen</span><select data-model="hydrogen"></select></label>',
      '  <label class="ag-bind-cell"><span>Neon</span><select data-model="neon"></select></label>',
      '</div>',
      '<div id="ag-acc-usage" hidden></div>',
      '<div id="ag-acc-msg"></div>',
    ].join('')
  }
  const $s = (id) => strip.querySelector('#' + id)
  const usageEl = $s('ag-acc-usage')
  const msgElS = $s('ag-acc-msg')
  const addBtnS = $s('ag-acc-add-g')
  const setStripMsg = (txt, isErr) => {
    if (!msgElS) return
    msgElS.style.color = isErr ? '#ff8fa3' : (String(txt || '').charAt(0) === '✓' ? '#8ee8b8' : '#8fa6cf')
    msgElS.textContent = txt || ''
  }

  const renderUsageStrip = (gAccs, activeId, lastId) => {
    usageEl.textContent = ''
    if (!gAccs.length) {
      const em = document.createElement('div')
      em.style.cssText = 'font-size:10px;color:#7f95bd;padding:3px 0'
      em.textContent = 'Chưa có acc Gemini nào trong Pool. Bấm "+ Acc" hoặc gửi 1 tin nhắn để tự nhận Acc chính.'
      usageEl.appendChild(em)
      return
    }
    const fracOf = (m) => {
      const f = m?.remainingFraction ?? m?.quotaInfo?.remainingFraction
      return f == null || Number.isNaN(+f) ? null : Math.min(1, Math.max(0, +f))
    }
    const colorOf = (f) => (f == null ? '#7f95bd' : f >= 0.5 ? '#35d07f' : f >= 0.2 ? '#f5b83d' : '#ff5c7a')
    gAccs.forEach((a) => {
      const isCur = activeId === a.id
      const isLast = Boolean(lastId && a.id === lastId)
      const row = document.createElement('div')
      row.className = 'ag-m-item'
      row.style.cssText = 'flex-direction:column;align-items:stretch;gap:4px;margin-top:4px;padding:6px 8px;' + (isCur || isLast ? 'border-color:rgba(139,116,255,.72);background:#152246' : '')
      const head = document.createElement('div')
      head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:5px'
      const lbl = document.createElement('span')
      lbl.style.cssText = 'font-size:10.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1'
      lbl.textContent = (a.email || a.name || a.id) + (isLast ? ' ● Vừa chạy' : '')
      const acts = document.createElement('div')
      acts.style.cssText = 'display:flex;gap:4px;flex:none'
      const useBtn = document.createElement('button')
      useBtn.type = 'button'; useBtn.className = 'ag-acc-btn' + (isCur ? ' primary' : ''); useBtn.textContent = isCur ? '✓ Ghim' : 'Dùng'
      useBtn.onclick = (e) => { e.stopPropagation(); apiPost('/active-account', { accountId: a.id }).then(() => refreshStrip(true)) }
      const delBtn = document.createElement('button')
      delBtn.type = 'button'; delBtn.className = 'ag-acc-btn'; delBtn.textContent = 'Xóa'
      delBtn.onclick = (e) => {
        e.stopPropagation()
        apiGet('').then((cfg) => apiPost('', {
          enabled: cfg.enabled !== false,
          activeAccountId: cfg.activeAccountId === a.id ? 'auto' : (cfg.activeAccountId || 'auto'),
          modelAccountMap: cfg.modelAccountMap || {},
          accounts: (cfg.accounts || []).filter((x) => x.id !== a.id),
          models: cfg.models || [],
        })).then(() => { setStripMsg('✓ Đã xóa ' + (a.email || a.name)); refreshStrip(true) })
      }
      acts.append(useBtn, delBtn)
      head.append(lbl, acts)
      row.appendChild(head)
      const ms = Array.isArray(a.usageModels) ? a.usageModels : []
      if (ms.length) {
        ms.slice(0, 4).forEach((m) => {
          const f = fracOf(m), pct = f == null ? null : Math.round(f * 100), c = colorOf(f)
          const l = document.createElement('div')
          l.style.cssText = 'display:flex;align-items:center;gap:5px;font-size:9.5px;color:#8fa6cf'
          const n = document.createElement('span')
          n.style.cssText = 'flex:0 1 110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap'
          n.textContent = m.displayName || m.id
          const tr = document.createElement('div')
          tr.style.cssText = 'flex:1;height:4px;border-radius:99px;background:rgba(147,183,255,.15);overflow:hidden'
          const fl = document.createElement('div')
          fl.style.cssText = 'height:100%;background:' + c + ';width:' + (pct == null ? 0 : pct) + '%'
          tr.appendChild(fl)
          const pc = document.createElement('span')
          pc.style.cssText = 'width:28px;text-align:right;font-weight:700;color:' + c
          pc.textContent = pct == null ? '--' : pct + '%'
          l.append(n, tr, pc)
          row.appendChild(l)
        })
      } else if (a.usageErr) {
        const er = document.createElement('div')
        er.style.cssText = 'font-size:9.5px;color:#ff8fa3'
        er.textContent = 'Quota: ' + a.usageErr
        row.appendChild(er)
      }
      usageEl.appendChild(row)
    })
  }

  const refreshStrip = async (withUsage = false) => {
    const [cfgRes, liveRes] = await Promise.all([apiGet(''), apiGet('/current-token')])
    const allAccs = Array.isArray(cfgRes?.accounts) ? cfgRes.accounts : []
    const gAccs = allAccs.filter((a) => a && a.provider === 'gemini' && a.enabled !== false)
    const activeId = String(cfgRes?.activeAccountId || 'auto')
    const lastId = String(cfgRes?.lastUsedAccount?.id || '')
    const map = cfgRes?.modelAccountMap && typeof cfgRes.modelAccountMap === 'object' ? cfgRes.modelAccountMap : {}
    const cur = gAccs.find((a) => a.id === activeId)
    const last = gAccs.find((a) => a.id === lastId)
    $s('ag-acc-active').textContent = activeId === 'auto'
      ? ('Auto' + (last ? ' · ● ' + (last.email || last.name || '') : (liveRes?.email ? ' · ' + liveRes.email : '')))
      : (cur?.email || cur?.name || 'Auto')
    $s('ag-acc-auto').classList.toggle('is-on', activeId === 'auto')
    addBtnS.textContent = '+ Acc ' + (gAccs.length + 1)

    strip.querySelectorAll('select[data-model]').forEach((sel) => {
      sel.textContent = ''
      const mk = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.appendChild(o) }
      mk('', 'Auto')
      gAccs.forEach((a, i) => mk(a.id, 'Acc ' + (i + 1) + ': ' + (a.email || a.name || a.id)))
      const bound = String(map[sel.dataset.model] || '')
      sel.value = gAccs.some((a) => a.id === bound) ? bound : ''
    })

    if (withUsage && gAccs.length) {
      await Promise.all(gAccs.map((a) =>
        apiGet('/usage?accountId=' + encodeURIComponent(a.id)).then((u) => {
          a.usageModels = Array.isArray(u?.models) ? u.models : []
          a.usageErr = u?.ok ? '' : (u?.error || u?.status || 'err')
        })
      ))
    }
    if (withUsage || !usageEl.hidden) renderUsageStrip(gAccs, activeId, lastId)
  }

  strip.querySelectorAll('select[data-model]').forEach((sel) => {
    sel.onclick = (e) => e.stopPropagation()
    sel.onchange = async (e) => {
      e.stopPropagation()
      const cfg = await apiGet('')
      const nextMap = { ...(cfg.modelAccountMap || {}) }
      if (sel.value) nextMap[sel.dataset.model] = sel.value
      else delete nextMap[sel.dataset.model]
      await apiPost('', {
        enabled: cfg.enabled !== false,
        activeAccountId: cfg.activeAccountId || 'auto',
        modelAccountMap: nextMap,
        accounts: cfg.accounts || [],
        models: cfg.models || [],
      })
      setStripMsg('✓ Đã gán ' + sel.dataset.model)
      refreshStrip(false)
    }
  })
  $s('ag-acc-auto').onclick = (e) => { e.stopPropagation(); apiPost('/active-account', { accountId: 'auto' }).then(() => refreshStrip(false)) }
  $s('ag-acc-usage-btn').onclick = (e) => { e.stopPropagation(); usageEl.hidden = !usageEl.hidden; if (!usageEl.hidden) refreshStrip(true) }
  $s('ag-acc-cfg').onclick = (e) => { e.stopPropagation(); openModelsModal() }

  let accPoll = null
  function geminiList(cfg) { return (Array.isArray(cfg?.accounts) ? cfg.accounts : []).filter((a) => a && a.provider === 'gemini') }
  addBtnS.onclick = async (e) => {
    e.stopPropagation()
    if (accPoll) { setStripMsg('⏳ Đang chờ đăng nhập Google — đừng bấm lại.'); return }
    addBtnS.disabled = true
    setStripMsg('Đang mở đăng nhập Google…')
    try {
      const keyOf = (a) => (a.id || '') + '|' + (a.apiKey || '')
      const base = new Set(geminiList(await apiGet('')).map(keyOf))
      const r = await apiPost('/oauth/start', {})
      if (!r.ok || !r.authUrl) throw new Error(r.error || 'Proxy lỗi')
      if (!window.open(r.authUrl, '_blank')) throw new Error('Popup bị chặn — hãy cho phép popup')
      setStripMsg('⏳ Chọn tài khoản Google ở tab vừa mở…')
      const deadline = Date.now() + 90000
      accPoll = setInterval(async () => {
        const added = geminiList(await apiGet('')).find((a) => !base.has(keyOf(a)))
        if (added || Date.now() > deadline) {
          clearInterval(accPoll); accPoll = null; addBtnS.disabled = false
          setStripMsg(added ? ('✓ Đã thêm ' + (added.email || added.name)) : '⌛ Hết 90s chờ đăng nhập', !added)
          refreshStrip(true)
        }
      }, 2500)
    } catch (err) {
      addBtnS.disabled = false
      setStripMsg('✗ ' + err.message, true)
    }
  }

  const placeStripInModelMenu = () => {
    const leaves = Array.from(document.querySelectorAll('button,a,[role="menuitem"],[role="button"],div,span'))
      .filter((el) => /^view usage$/i.test((el.textContent || '').trim()) && el.getBoundingClientRect().width > 0)
      .sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)
    const leaf = leaves[0]
    if (!leaf) return
    const row = leaf.closest('button,a,[role="menuitem"],[role="button"]') || leaf.parentElement || leaf
    if (strip.parentElement === row.parentElement && strip.nextElementSibling === row) return
    row.before(strip)
    refreshStrip(false)
  }

  const injectAgarmorSettings = () => {
    const q = (k) => document.querySelector('[data-agarmor-settings-item="' + k + '"]')
    if (q('models') && q('theme')) return
    q('models')?.remove(); q('theme')?.remove()
    const dlg = Array.from(document.querySelectorAll('[role="dialog"],dialog'))
      .find((el) => { const r = el.getBoundingClientRect(); return r.width > 480 && r.height > 320 })
    const scope = dlg || document
    const sr = dlg?.getBoundingClientRect()
    let best = null
    for (const el of scope.querySelectorAll('button,a,[role="button"],[role="tab"],li,div,span')) {
      const t = (el.textContent || '').trim()
      if (!/^(appearance|models?|general)(\s|$)/i.test(t)) continue
      const r = el.getBoundingClientRect()
      if (r.width < 70 || r.width > 360 || r.height < 20 || r.height > 56) continue
      if (sr && r.left > sr.left + sr.width * 0.5) continue
      const score = (/^general/i.test(t) ? 1e6 : 0) + (/^(BUTTON|A|LI)$/.test(el.tagName) ? 0 : 2e6) + r.left * 10 + r.top
      if (!best || score < best.score) best = { el, score }
    }
    if (best) {
      const tpl = best.el.closest('button,a,[role="button"],[role="tab"],li') || best.el
      const mk = (key, label, fn) => {
        const el = document.createElement(tpl.tagName)
        el.className = String(tpl.className || '').split(/\s+/).filter((c) => !/active|selected|current/i.test(c)).join(' ')
        if (tpl.style?.cssText) el.style.cssText = tpl.style.cssText
        el.dataset.agarmorSettingsItem = key
        el.setAttribute('role', tpl.getAttribute('role') || 'button')
        el.removeAttribute('href'); el.removeAttribute('aria-current')
        if (tpl.tagName === 'BUTTON') el.type = 'button'
        el.textContent = label
        el.onclick = (e) => { e.preventDefault(); e.stopPropagation(); fn() }
        return el
      }
      tpl.after(mk('models', 'AgArmor · Models & Pool', openModelsModal), mk('theme', 'AgArmor · Giao diện & Pet', openThemeModal))
    }
  }

  const findSettingsAnchor = () => {
    for (const el of document.querySelectorAll('button, a, [role="button"]')) {
      const t = (el.textContent || '').trim()
      if (!/^settings$/i.test(t)) continue
      const r = el.getBoundingClientRect()
      if (r.width >= 60 && r.height >= 18 && r.top > innerHeight * 0.55 && r.left < innerWidth * 0.45) return r
    }
    return null
  }

  const place = () => {
    if (!d.isConnected) document.documentElement.appendChild(d)
    ensureWatermark()
    ensureWinFrame()
    clampStepsCard(document.getElementById('agarmor-steps-card'))

    const br = d.getBoundingClientRect()
    const bw = br.width || 84, bh = br.height || 24
    const sr = findSettingsAnchor()
    let left, top
    if (sr && sr.width >= bw + 92) {
      left = sr.right - bw - 4
      top = sr.top + (sr.height - bh) / 2
    } else if (sr) {
      left = sr.right + 8
      top = sr.top + (sr.height - bh) / 2
    } else {
      left = innerWidth - bw - 18
      top = innerHeight - bh - 14
    }
    left = Math.max(6, Math.min(left, innerWidth - bw - 6))
    top = Math.max(6, Math.min(top, innerHeight - bh - 6))
    d.style.left = Math.round(left) + 'px'
    d.style.top = Math.round(top) + 'px'
    try { placeStripInModelMenu() } catch {}
    try { injectAgarmorSettings() } catch {}

    try {
      if (!document.getElementById('agarmor-settings-models-card')) {
        const heads = document.querySelectorAll('h2,h3,div,span')
        for (const h of heads) {
          if ((h.textContent || '').trim() === 'API Keys' && h.parentElement) {
            const card = document.createElement('div')
            card.id = 'agarmor-settings-models-card'
            card.style.cssText = 'margin-top:16px;padding:14px 16px;border-radius:12px;border:1px solid rgba(147,183,255,.24);background:rgba(15,23,44,.72);display:flex;align-items:center;justify-content:space-between;gap:12px'
            const info = document.createElement('div')
            const ttl = document.createElement('div')
            ttl.style.cssText = 'font-weight:700;font-size:13px;color:#ecf2ff'
            ttl.textContent = 'Custom Models (AgArmor)'
            const sub = document.createElement('div')
            sub.style.cssText = 'font-size:11.5px;color:#9eb6e0;margin-top:2px'
            sub.textContent = 'Thêm OpenAI, GitHub Copilot, Claude, Ollama hoặc Base URL tùy chỉnh.'
            info.append(ttl, sub)
            const btnWrap = document.createElement('div')
            btnWrap.style.cssText = 'display:flex;gap:6px;flex-shrink:0'
            const btn = document.createElement('button')
            btn.type = 'button'
            btn.className = 'ag-m-btn primary'
            btn.textContent = '⚙ Cài đặt Model'
            btn.onclick = () => openModelsModal()
            const btnTheme = document.createElement('button')
            btnTheme.type = 'button'
            btnTheme.className = 'ag-m-btn'
            btnTheme.textContent = '🎨 Giao diện & Pet'
            btnTheme.onclick = () => openThemeModal()
            btnWrap.append(btn, btnTheme)
            card.append(info, btnWrap)
            h.parentElement.appendChild(card)
            break
          }
        }
      }
    } catch (e) {}

    if (WM && LOGO_ON) {
      const wm = document.getElementById('agarmor-watermark')
      if (wm) {
        const sideW = sr ? Math.round(sr.right + 8) : 0
        wm.style.left = sideW + 'px'
        wm.style.top = '0px'
        wm.style.width = Math.max(200, innerWidth - sideW) + 'px'
        wm.style.height = Math.round(innerHeight * 0.85) + 'px'
      }
    }
  }

  place()
  requestAnimationFrame(place); setTimeout(place, 240); setTimeout(place, 900)
  if (!window.__agarmorBadgeWatch) {
    window.__agarmorBadgeWatch = 1
    addEventListener('resize', place, { passive: true })
    addEventListener('scroll', place, { passive: true, capture: true })
    try { new ResizeObserver(place).observe(document.body) } catch (e) {}
    try {
      new MutationObserver(() => requestAnimationFrame(place))
        .observe(document.documentElement, { childList: true, subtree: true })
    } catch (e) {}
    setInterval(place, 1200)
  }
})()`
}

export const BADGE_JS = badgeJs(logoSrc())

export const badgeJsFor = (cfg) => badgeJs(logoSrc(), badgeOptsFrom(cfg))

export function badgeBlock(opts = {}) {
  const js = JSON.stringify(badgeJs(logoSrc(), opts))
  const re = "/^https?:\\/\\/127\\.0\\.0\\.1/"
  const fontPort = Number(opts.port || 50100)
  const fontOrigin = 'http://127.0.0.1:' + fontPort
  const kitRoot = typeof opts.kitRoot === 'string' && opts.kitRoot ? opts.kitRoot : ROOT
  const allowFont = opts.font !== false
  const allowRounded = opts.rounded !== false
  const allowSteps = opts.steps === true
  const bgHex = typeof opts.bg === 'string' && opts.bg.trim() ? opts.bg.trim() : '#0b1020'
  const needCspPatch = allowFont || allowSteps
  return [
    MARK,
    badgeCfgSig(opts),
    'try {',
    "  const { app: _agApp, webContents: _agWcApi, session: _agSession, screen: _agScreen, BaseWindow: _agBaseWin, BrowserWindow: _agBrowserWin } = require('electron')",
    '  const _agDbg = (m) => { try { require("fs").appendFileSync(process.env.AGARMOR_BADGE_DEBUG || require("path").join(require("os").tmpdir(), "agarmor-badge.log"), Date.now() + " " + m + "\\n") } catch (e) {} }',
    '  const _agKit = ' + JSON.stringify(kitRoot),
    '  const _agPort = ' + fontPort,
    '  let _agProxyBusy = false',
    '  const _agEnsureProxy = () => {',
    '    try {',
    '      if (_agProxyBusy || !_agKit) return',
    '      _agProxyBusy = true',
    '      let done = false',
    '      const startProxy = () => {',
    '        if (done) return; done = true',
    '        try {',
    '          const fs = require("fs"); const path = require("path")',
    '          const cli = path.join(_agKit, "bin", "agarmor.mjs")',
    '          if (!fs.existsSync(cli)) { _agProxyBusy = false; return }',
    '          const cp = require("child_process").spawn("node", [cli, "divert", "start"], { cwd: _agKit, detached: true, windowsHide: true, stdio: "ignore" })',
    '          cp.unref && cp.unref()',
    '        } catch (e) {}',
    '        setTimeout(() => { _agProxyBusy = false }, 3000)',
    '      }',
    '      const req = require("http").get("http://127.0.0.1:" + _agPort + "/__agarmor_alive", { timeout: 600 }, (res) => {',
    '        done = true; res.resume(); _agProxyBusy = false',
    '      })',
    '      req.on("error", startProxy)',
    '      req.on("timeout", () => { try { req.destroy() } catch (e) {} startProxy() })',
    '    } catch (e) { _agProxyBusy = false }',
    '  }',
    '  _agEnsureProxy()',
    allowRounded
      ? [
        '  const _agWinSeen = new WeakSet()',
        '  const _agIsWin10 = process.platform === "win32" && Number(String(require("os").release() || "0").split(".")[2] || 0) < 22000',
        '  const _agBgHex = ' + JSON.stringify(bgHex),
        '  const _agFrameX = (() => {',
        '    if (!_agIsWin10) return 0',
        '    try {',
        '      const out = require("child_process").execFileSync("reg.exe", ["query", "HKCU\\\\Control Panel\\\\Desktop\\\\WindowMetrics"], { encoding: "utf8", windowsHide: true, timeout: 1500 })',
        '      const mb = out.match(/\\bBorderWidth\\s+REG_SZ\\s+(-?\\d+)/i)',
        '      const mp = out.match(/\\bPaddedBorderWidth\\s+REG_SZ\\s+(-?\\d+)/i)',
        '      const bw = mb ? Math.max(1, Math.round(Math.abs(Number(mb[1])) / 15)) : 1',
        '      const pb = mp ? Math.round(Math.abs(Number(mp[1])) / 15) : 4',
        '      return bw + 3 + pb',
        '    } catch (e) { return 4 }',
        '  })()',
        '  const _agApplyRound = (_w) => {',
        '    try {',
        '      if (!_agIsWin10 || !_w || (_w.isDestroyed && _w.isDestroyed()) || typeof _w.setShape !== "function") return',
        '      if (typeof _w.setBackgroundColor === "function") { try { _w.setBackgroundColor(_agBgHex) } catch (e) {} }',
        '      const sz = _w.getSize && _w.getSize()',
        '      const cs = _w.getContentSize && _w.getContentSize()',
        '      const wb = _w.getBounds && _w.getBounds()',
        '      const cb = _w.getContentBounds && _w.getContentBounds()',
        '      const cw = (cs && cs[0]) || (cb && cb.width) || (sz && sz[0]) || 0',
        '      const ch = (cs && cs[1]) || (cb && cb.height) || (sz && sz[1]) || 0',
        '      if (cw < 420 || ch < 260) return',
        '      if ((_w.isMaximized && _w.isMaximized()) || (_w.isFullScreen && _w.isFullScreen())) { _w.setShape([]); return }',
        '      const measuredOx = (wb && cb) ? Math.max(0, Math.round(cb.x - wb.x)) : 0',
        '      const ox = measuredOx > 0 ? measuredOx : _agFrameX',
        '      const measuredOy = (wb && cb) ? Math.max(0, Math.round(cb.y - wb.y)) : 0',
        '      const topClip = Math.max(measuredOy, 1)',
        '      const bodyH = Math.max(1, ch - (topClip - measuredOy))',
        '      const r = Math.min(16, Math.floor(Math.min(cw, bodyH) / 6))',
        '      const rects = []',
        '      for (let y = 0; y < r; y++) {',
        '        const dy = r - y - 0.5',
        '        const dx = Math.max(0, Math.ceil(r - Math.sqrt(Math.max(0, r * r - dy * dy))))',
        '        rects.push({ x: ox + dx, y: topClip + y, width: Math.max(1, cw - dx * 2), height: 1 })',
        '      }',
        '      rects.push({ x: ox, y: topClip + r, width: cw, height: Math.max(1, bodyH - r * 2) })',
        '      for (let y = 0; y < r; y++) {',
        '        const dy = y + 0.5',
        '        const dx = Math.max(0, Math.ceil(r - Math.sqrt(Math.max(0, r * r - dy * dy))))',
        '        rects.push({ x: ox + dx, y: topClip + bodyH - r + y, width: Math.max(1, cw - dx * 2), height: 1 })',
        '      }',
        '      _w.setShape(rects)',
        '    } catch (e) {}',
        '  }',
        '  const _agHasWc = (_view, _wc) => {',
        '    if (!_view) return false',
        '    if (_view.webContents === _wc) return true',
        '    const ch = _view.children',
        '    if (Array.isArray(ch)) { for (const c of ch) { if (_agHasWc(c, _wc)) return true } }',
        '    return false',
        '  }',
        '  const _agOwnerWin = (_wc) => {',
        '    try {',
        '      if (_agBrowserWin && _agBrowserWin.fromWebContents) { const bw = _agBrowserWin.fromWebContents(_wc); if (bw) return bw }',
        '      const wins = (_agBaseWin && _agBaseWin.getAllWindows ? _agBaseWin.getAllWindows() : (_agBrowserWin && _agBrowserWin.getAllWindows ? _agBrowserWin.getAllWindows() : []))',
        '      for (const w of wins) { if (w && !w.isDestroyed() && (w.webContents === _wc || _agHasWc(w.contentView, _wc))) return w }',
        '      for (const w of wins) { if (w && !w.isDestroyed() && w.isFocused && w.isFocused()) return w }',
        '      return wins.find((w) => w && !w.isDestroyed()) || null',
        '    } catch (e) { return null }',
        '  }',
        '  let _agRszState = null',
        '  const _agStopResize = () => {',
        '    if (!_agRszState) return',
        '    clearInterval(_agRszState.timer)',
        '    const w = _agRszState.win',
        '    _agRszState = null',
        '    if (w && !w.isDestroyed()) _agApplyRound(w)',
        '  }',
        '  const _agStartResize = (_w, dir) => {',
        '    try {',
        '      _agStopResize()',
        '      if (!_agIsWin10 || !_agScreen || !_w || _w.isDestroyed()) return',
        '      if ((_w.isMaximized && _w.isMaximized()) || (_w.isFullScreen && _w.isFullScreen())) return',
        '      const startPt = _agScreen.getCursorScreenPoint()',
        '      const startB = _w.getBounds()',
        '      const minSz = (_w.getMinimumSize && _w.getMinimumSize()) || [640, 420]',
        '      const minW = Math.max(480, minSz[0] || 640)',
        '      const minH = Math.max(320, minSz[1] || 420)',
        '      let lastX = startPt.x, lastY = startPt.y',
        '      const tick = () => {',
        '        try {',
        '          if (!_agRszState || !_w || _w.isDestroyed() || (_w.isMaximized && _w.isMaximized())) { _agStopResize(); return }',
        '          const pt = _agScreen.getCursorScreenPoint()',
        '          if (pt.x === lastX && pt.y === lastY) return',
        '          lastX = pt.x; lastY = pt.y',
        '          const dx = pt.x - startPt.x, dy = pt.y - startPt.y',
        '          let x = startB.x, y = startB.y, width = startB.width, height = startB.height',
        '          if (dir.indexOf("e") >= 0) width = Math.max(minW, startB.width + dx)',
        '          if (dir.indexOf("s") >= 0) height = Math.max(minH, startB.height + dy)',
        '          if (dir.indexOf("w") >= 0) { width = Math.max(minW, startB.width - dx); x = startB.x + (startB.width - width) }',
        '          if (dir.indexOf("n") >= 0) { height = Math.max(minH, startB.height - dy); y = startB.y + (startB.height - height) }',
        '          _w.setBounds({ x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) })',
        '          _agApplyRound(_w)',
        '        } catch (e) { _agStopResize() }',
        '      }',
        '      const timer = setInterval(tick, 16)',
        '      _agRszState = { win: _w, timer }',
        '      _w.once && _w.once("blur", _agStopResize)',
        '      _w.once && _w.once("closed", _agStopResize)',
        '    } catch (e) { _agStopResize() }',
        '  }',
        '  const _agBindResizeWc = (_wc) => {',
        '    try {',
        '      if (!_agIsWin10 || !_wc || _wc.__agResizeBound) return',
        '      _wc.__agResizeBound = true',
        '      _wc.on("console-message", (ev, a1, a2) => {',
        '        const msg = typeof a2 === "string" ? a2 : (typeof a1 === "string" ? a1 : (ev && typeof ev.message === "string" ? ev.message : ""))',
        '        if (!msg || msg.indexOf("__AGARMOR_RSZ__:") !== 0) return',
        '        if (msg === "__AGARMOR_RSZ__:stop") { _agStopResize(); return }',
        '        const m = msg.match(/^__AGARMOR_RSZ__:start:(n|s|e|w|ne|nw|se|sw)$/)',
        '        if (m) _agStartResize(_agOwnerWin(_wc), m[1])',
        '      })',
        '    } catch (e) {}',
        '  }',
        '  const _agWatchWin = (_w) => {',
        '    try {',
        '      if (!_agIsWin10 || !_w || _agWinSeen.has(_w) || (_w.isDestroyed && _w.isDestroyed())) return',
        '      _agWinSeen.add(_w)',
        '      for (const ev of ["ready-to-show", "show", "resize", "resized", "maximize", "unmaximize", "restore", "enter-full-screen", "leave-full-screen"]) {',
        '        _w.on && _w.on(ev, () => _agApplyRound(_w))',
        '      }',
        '      _agApplyRound(_w)',
        '    } catch (e) {}',
        '  }',
        '  const _agScanWins = () => {',
        '    try {',
        '      const wins = (_agBaseWin && _agBaseWin.getAllWindows ? _agBaseWin.getAllWindows() : (_agBrowserWin && _agBrowserWin.getAllWindows ? _agBrowserWin.getAllWindows() : []))',
        '      for (const w of wins) _agWatchWin(w)',
        '    } catch (e) {}',
        '  }',
      ].join('\n')
      : '',
    '  const _agPut = (_wc) => {',
    '    _agDbg("put called")',
    '    if (!_wc || (_wc.isDestroyed && _wc.isDestroyed())) { _agDbg("skip destroyed"); return }',
    allowRounded ? '    _agScanWins()' : '',
    allowRounded ? '    _agBindResizeWc(_wc)' : '',
    '    const u = (_wc.getURL && _wc.getURL()) || ""',
    '    _agDbg("url=" + u.slice(0, 60))',
    '    if (!' + re + '.test(u)) { _agDbg("skip url"); return }',
    '    _agDbg("injecting")',
    '    const run = () => { try { _wc.executeJavaScript(' + (allowRounded ? '(_agIsWin10 ? "document.documentElement.dataset.agWin10=\'1\';document.documentElement.style.setProperty(\'--ag-frame-top\',\'1px\');" : "") + ' : '') + js + ').then(() => _agDbg("resolved")).catch((e) => _agDbg("rejected " + (e && e.message))) } catch (e) { _agDbg("throw " + e.message) } }',
    '    run()',
    '    let n = 0',
    '    const t = setInterval(() => { n++; run(); if (n >= 5) clearInterval(t) }, 1500)',
    '    t.unref && t.unref()',
    '  }',
    '  _agApp.on("browser-window-focus", _agEnsureProxy)',
    '  _agApp.on("web-contents-created", (_e, _wc) => {',
    '    _agDbg("hook fired")',
    allowRounded ? '    _agScanWins()' : '',
    '    for (const ev of ["dom-ready", "did-finish-load", "did-navigate", "did-frame-finish-load"]) {',
    '      _wc.on(ev, () => _agPut(_wc))',
    '    }',
    '  })',
    allowRounded ? '  _agApp.on("browser-window-created", (_e, _w) => _agWatchWin(_w))' : '',
    '  _agApp.whenReady().then(() => {',
    allowRounded ? '    _agScanWins()' : '',
    needCspPatch
      ? '    try { if (_agSession && _agSession.defaultSession && !global.__agarmorFontCsp) { global.__agarmorFontCsp = true; _agSession.defaultSession.webRequest.onHeadersReceived((d, cb) => { try { const h = d.responseHeaders || {}; for (const k of Object.keys(h)) { if (k.toLowerCase() === "content-security-policy") { h[k] = [].concat(h[k]).map((v) => { let s = String(v || ""); ' +
        (allowFont ? 's = /font-src/i.test(s) ? s.replace(/font-src([^;]*)/i, "font-src$1 ' + fontOrigin + '") : (s + "; font-src \'self\' data: ' + fontOrigin + '"); ' : '') +
        (allowSteps ? 's = /connect-src/i.test(s) ? s.replace(/connect-src([^;]*)/i, "connect-src$1 ' + fontOrigin + '") : (s + "; connect-src \'self\' ' + fontOrigin + '"); ' : '') +
        's = /img-src/i.test(s) ? s.replace(/img-src([^;]*)/i, "img-src$1 ' + fontOrigin + '") : (s + "; img-src \'self\' data: blob: ' + fontOrigin + '"); ' +
        's = /media-src/i.test(s) ? s.replace(/media-src([^;]*)/i, "media-src$1 ' + fontOrigin + '") : (s + "; media-src \'self\' data: blob: ' + fontOrigin + '"); ' +
        'return s; }); } } cb({ responseHeaders: h }); } catch { cb({ cancel: false }); } }); } } catch (e) {}'
      : '',
    '    for (const wc of _agWcApi.getAllWebContents()) _agPut(wc)',
    '  }).catch(() => {})',
    "} catch (e) { console.error('[agarmor-badge]', e && e.message) }",
    '',
  ].filter((line) => line !== '').join('\n')
}

export function injectBadge(asar, mainPath = TARGET_ENTRY, opts = {}) {
  const src = readEntry(asar, mainPath)
  if (!src) return { ok: false, why: 'main-missing' }
  const text = src.toString('utf8')
  const sig = badgeCfgSig(opts)
  if (text.includes(MARK) && text.includes(sig)) return { ok: true, changed: false, path: mainPath }

  let base = text
  for (const old of OLD_MARKS) {
    const i = base.lastIndexOf(old)
    if (i >= 0) { base = base.slice(0, i).replace(/\s+$/, '') + '\n'; break }
  }
  return { ok: true, changed: true, path: mainPath, upgraded: base !== text, override: Buffer.from(base + badgeBlock(opts), 'utf8') }
}
