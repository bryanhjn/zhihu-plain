const fs = require('fs')
const path = require('path')
const { ipcRenderer, webFrame } = require('electron')

const SCRIPTS = [
  'zhihu-hide-navbar.user.js',
  'zhihu-hide-sidebar.user.js',
  'zhihu-remove-feed-ads.user.js',
  'zhihu-plain-actions.user.js',
  'zhihu-float-collapse.user.js',
]

if (window.top === window) {
  const dir = path.join(__dirname, '..')
  for (const name of SCRIPTS) {
    const file = path.join(dir, name)
    if (!fs.existsSync(file)) continue
    const text = fs.readFileSync(file, 'utf8').replace(/^\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\s*/, '')
    webFrame.executeJavaScript(text).catch(() => {})
  }
}

let dragging = false

document.addEventListener('mousedown', (event) => {
  if (!event.altKey || event.button !== 0) return
  dragging = true
  event.preventDefault()
  event.stopPropagation()
  ipcRenderer.send('drag-start', { x: event.screenX, y: event.screenY })
}, true)

document.addEventListener('mousemove', (event) => {
  if (!dragging) return
  event.preventDefault()
  ipcRenderer.send('drag-move', { x: event.screenX, y: event.screenY })
}, true)

function endDrag() {
  if (!dragging) return
  dragging = false
  ipcRenderer.send('drag-end')
}

document.addEventListener('mouseup', endDrag, true)
window.addEventListener('blur', endDrag)
