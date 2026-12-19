// WebView2 runs this script in every frame. Only lay out the host page.
(() => {
  const host = 'https://patch.gg'
  const toggle = 'nocturne:toggle-fullscreen'
  const player = 'iframe[src*=".patchusercontent.com/"]'
  const isHost = window === top && location.origin === host
  if (!isHost && (parent !== top || !location.hostname.endsWith('.patchusercontent.com'))) return

  addEventListener('keydown', event => {
    if (event.code !== 'F11' && !(event.altKey && event.code === 'Enter')) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if (event.repeat) return
    if (isHost) window.ipc.postMessage('toggle-fullscreen')
    else parent.postMessage(toggle, host)
  }, true)
  if (!isHost) return

  addEventListener('message', event => {
    if (event.data === toggle && event.source === document.querySelector(player)?.contentWindow)
      window.ipc.postMessage('toggle-fullscreen')
  })

  // Apply before first paint, including when Patch replaces the frame on load.
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(`
    body > header, body header { display: none !important; }
    html, body { margin: 0 !important; overflow: hidden !important; background: #060b16 !important; }
    ${player} {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      max-width: none !important;
      max-height: none !important;
      border: 0 !important;
      border-radius: 0 !important;
    }
  `)
  document.adoptedStyleSheets.push(sheet)
  document.addEventListener('load', event => {
    if (event.target.matches?.(player)) event.target.focus({preventScroll: true})
  }, true)
})()
