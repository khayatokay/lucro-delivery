const { contextBridge, ipcRenderer } = require('electron')

// Expõe flag para o React saber que está no Electron
contextBridge.exposeInMainWorld('__ELECTRON__', true)

// Expõe API segura para comunicação com o processo principal
contextBridge.exposeInMainWorld('electronAPI', {
  // Diálogos nativos de arquivo
  showSaveDialog: (options) => ipcRenderer.invoke('dialog:showSaveDialog', options),
  showOpenDialog: (options) => ipcRenderer.invoke('dialog:showOpenDialog', options),
  saveFile: (filePath, content) => ipcRenderer.invoke('fs:saveFile', filePath, content),
  readFile: (filePath) => ipcRenderer.invoke('fs:readFile', filePath),

  // Notificações nativas
  showNotification: (title, body) => ipcRenderer.invoke('notification:show', title, body),

  // Auto-updater
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', (_event, info) => callback(info)),
  onUpdateDownloaded: (callback) => ipcRenderer.on('update-downloaded', (_event, info) => callback(info)),
  installUpdate: () => ipcRenderer.invoke('updater:install'),

  // Navegação via menu nativo
  onNavigate: (callback) => ipcRenderer.on('navigate', (_event, screen) => callback(screen)),

  // Título da janela
  setWindowTitle: (title) => ipcRenderer.invoke('window:setTitle', title),

  // Remover listeners (cleanup)
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
})
