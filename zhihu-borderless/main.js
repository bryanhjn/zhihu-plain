const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron')
const path = require('path')

Menu.setApplicationMenu(null)

const drags = new Map()

ipcMain.on('drag-start', (event, pt) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return
  const [x, y] = win.getPosition()
  drags.set(event.sender.id, { win, x, y, sx: pt.x, sy: pt.y })
})

ipcMain.on('drag-move', (event, pt) => {
  const drag = drags.get(event.sender.id)
  if (!drag || drag.win.isDestroyed()) return
  drag.win.setPosition(Math.round(drag.x + pt.x - drag.sx), Math.round(drag.y + pt.y - drag.sy))
})

ipcMain.on('drag-end', (event) => {
  drags.delete(event.sender.id)
})

function chromeUserAgent() {
  const chrome = process.versions.chrome
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chrome} Safari/537.36`
}

function createWindow(url) {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 480,
    minHeight: 320,
    frame: false,
    thickFrame: true,
    resizable: true,
    autoHideMenuBar: true,
    backgroundColor: '#f6f6f6',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  win.webContents.setUserAgent(chromeUserAgent())
  win.webContents.setWindowOpenHandler(({ url: next }) => {
    if (/^https:\/\/([^/]+\.)?zhihu\.com(\/|$)/.test(next)) createWindow(next)
    else shell.openExternal(next)
    return { action: 'deny' }
  })
  win.loadURL(url)
  return win
}

app.whenReady().then(() => {
  createWindow('https://www.zhihu.com/')
})

app.on('window-all-closed', () => {
  app.quit()
})
