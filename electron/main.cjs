const { app, BrowserWindow, ipcMain, Menu, Tray, dialog, Notification, nativeImage, shell } = require('electron')
const path = require('path')
const { autoUpdater } = require('electron-updater')

const isDev = !app.isPackaged
let mainWindow = null
let tray = null

// ─── Criar janela principal ───────────────────────────────────────────────────
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'Lucro Delivery',
    icon: path.join(__dirname, '../public/icon-512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    const indexPath = path.join(app.getAppPath(), 'dist', 'index.html')
    mainWindow.loadFile(indexPath).catch((err) => {
      console.error('Falha ao carregar index.html:', indexPath, err)
    })
  }

  // Minimizar para tray ao fechar
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// ─── App lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  createWindow()
  createTray()
  createMenu()
  setupIPC()
  setupAutoUpdater()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  app.isQuitting = true
})

// ─── System Tray ─────────────────────────────────────────────────────────────
function createTray() {
  const iconPath = path.join(__dirname, '../public/icon-192.png')
  tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }))

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Abrir Lucro Delivery',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus()
        }
      },
    },
    {
      label: 'Dashboard',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.webContents.send('navigate', 'dashboard')
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Sair',
      click: () => {
        app.isQuitting = true
        app.quit()
      },
    },
  ])

  tray.setToolTip('Lucro Delivery')
  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })
}

// ─── Menu nativo da janela ────────────────────────────────────────────────────
function createMenu() {
  const template = [
    {
      label: 'Arquivo',
      submenu: [
        {
          label: 'Nova Calculadora',
          accelerator: 'CmdOrCtrl+N',
          click: () => mainWindow?.webContents.send('navigate', 'calculator'),
        },
        {
          label: 'Exportar Relatório',
          click: () => mainWindow?.webContents.send('navigate', 'relatorio'),
        },
        { type: 'separator' },
        {
          label: 'Sair',
          accelerator: 'Alt+F4',
          click: () => { app.isQuitting = true; app.quit() },
        },
      ],
    },
    {
      label: 'Dados',
      submenu: [
        {
          label: 'Backup',
          accelerator: 'CmdOrCtrl+B',
          click: () => mainWindow?.webContents.send('navigate', 'backup'),
        },
        {
          label: 'Restaurar',
          click: () => mainWindow?.webContents.send('navigate', 'backup'),
        },
      ],
    },
    {
      label: 'Configurações',
      accelerator: 'CmdOrCtrl+,',
      click: () => mainWindow?.webContents.send('navigate', 'settings'),
    },
    {
      label: 'Ajuda',
      submenu: [
        {
          label: 'Sobre',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Sobre o Lucro Delivery',
              message: 'Lucro Delivery',
              detail: `Versão ${app.getVersion()}\n\nPrecifique certo. Lucre de verdade.`,
            })
          },
        },
        {
          label: 'Verificar Atualizações',
          click: () => autoUpdater.checkForUpdates(),
        },
      ],
    },
  ]

  if (isDev) {
    template.push({
      label: 'Dev',
      submenu: [
        { label: 'Recarregar', accelerator: 'F5', click: () => mainWindow?.reload() },
        { label: 'DevTools', accelerator: 'F12', click: () => mainWindow?.webContents.toggleDevTools() },
      ],
    })
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────
function setupIPC() {
  // Diálogo Salvar
  ipcMain.handle('dialog:showSaveDialog', async (_event, options) => {
    return dialog.showSaveDialog(mainWindow, options)
  })

  // Diálogo Abrir
  ipcMain.handle('dialog:showOpenDialog', async (_event, options) => {
    return dialog.showOpenDialog(mainWindow, options)
  })

  // Salvar arquivo no disco
  ipcMain.handle('fs:saveFile', async (_event, filePath, content) => {
    const fs = require('fs').promises
    await fs.writeFile(filePath, content, 'utf8')
    return { success: true }
  })

  // Ler arquivo do disco
  ipcMain.handle('fs:readFile', async (_event, filePath) => {
    const fs = require('fs').promises
    const content = await fs.readFile(filePath, 'utf8')
    return content
  })

  // Notificação nativa
  ipcMain.handle('notification:show', async (_event, title, body) => {
    if (Notification.isSupported()) {
      new Notification({ title, body }).show()
    }
  })

  // Instalar update
  ipcMain.handle('updater:install', () => {
    autoUpdater.quitAndInstall()
  })

  // Título da janela
  ipcMain.handle('window:setTitle', async (_event, title) => {
    mainWindow?.setTitle(title)
  })
}

// ─── Auto-updater ─────────────────────────────────────────────────────────────
function setupAutoUpdater() {
  if (isDev) return

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('update-available', (info) => {
    mainWindow?.webContents.send('update-available', info)
  })

  autoUpdater.on('update-downloaded', (info) => {
    mainWindow?.webContents.send('update-downloaded', info)
  })

  autoUpdater.checkForUpdatesAndNotify()
}
