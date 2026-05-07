const { app, BrowserWindow, Notification, ipcMain, nativeTheme } = require('electron')
const path = require('path')

let win

function createWindow() {
  win = new BrowserWindow({
    width: 360,
    height: 480,
    resizable: false,
    alwaysOnTop: true,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
    backgroundColor: '#c0392b',
    show: false,
  })

  win.loadFile(path.join(__dirname, 'index.html'))
  win.once('ready-to-show', () => win.show())
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

ipcMain.on('notify', (_, { title, body }) => {
  if (Notification.isSupported()) {
    new Notification({ title, body, silent: false }).show()
  }
})
