# Electron Windows Desktop Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar suporte Electron ao Lucro Delivery para gerar um app Windows nativo com sidebar de navegação, funcionalidades nativas (tray, notificações, diálogos de arquivo) e installer profissional `.exe`/`.msi`.

**Architecture:** O Electron envolve o app React existente sem alterar nenhuma tela. O `preload.cjs` injeta `window.__ELECTRON__ = true` para que o React renderize a sidebar de desktop em vez do bottom tab bar mobile. Todas as 40+ telas continuam inalteradas.

**Tech Stack:** Electron 32, electron-builder 25, electron-updater 6, concurrently, wait-on, React 19 (existente), Vite 7 (existente)

---

## Chunk 1: Setup Electron + Janela Básica

### Task 1: Instalar dependências Electron

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Instalar dependências**

```bash
cd "C:/Users/leafa/Music/APK/lucro-delivery"
npm install --save-dev electron@^32 electron-builder@^25 concurrently@^9 wait-on@^8
npm install electron-updater@^6
```

- [ ] **Step 2: Verificar instalação**

```bash
npx electron --version
```
Esperado: `v32.x.x`

- [ ] **Step 3: Adicionar campo `main` e scripts no `package.json`**

Abrir `package.json` e adicionar:

```json
{
  "main": "electron/main.cjs",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "electron:dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "electron:build": "vite build && electron-builder --win"
  }
}
```

> **Importante:** O projeto usa `"type": "module"` (ESM). Os arquivos Electron usam extensão `.cjs` para serem tratados como CommonJS — evita conflitos.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install electron dependencies"
```

---

### Task 2: Criar `electron/preload.cjs`

**Files:**
- Create: `electron/preload.cjs`

- [ ] **Step 1: Criar a pasta e o arquivo**

Criar `electron/preload.cjs`:

```js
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

  // Remover listeners (cleanup)
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
})
```

- [ ] **Step 2: Commit**

```bash
git add electron/preload.cjs
git commit -m "feat(electron): add preload with contextBridge API"
```

---

### Task 3: Criar `electron/main.cjs` — janela básica

**Files:**
- Create: `electron/main.cjs`

- [ ] **Step 1: Criar `electron/main.cjs` com janela básica**

```js
const { app, BrowserWindow, ipcMain, Menu, Tray, dialog, Notification, nativeImage, shell } = require('electron')
const path = require('path')
const { autoUpdater } = require('electron-updater')

const isDev = process.env.NODE_ENV !== 'production'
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
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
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
```

- [ ] **Step 2: Testar abertura do app em modo dev**

```bash
npm run electron:dev
```

Esperado: janela Electron abre com o app React carregado em `http://localhost:5173`

- [ ] **Step 3: Verificar que o console do Electron não tem erros críticos**

Abrir DevTools na janela (F12) e verificar Console — sem erros de `contextBridge` ou `preload`.

- [ ] **Step 4: Commit**

```bash
git add electron/main.cjs
git commit -m "feat(electron): add main process with window, tray, menu and IPC"
```

---

### Task 4: Atualizar `vite.config.js` para Electron

**Files:**
- Modify: `vite.config.js`

- [ ] **Step 1: Atualizar vite.config.js**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',  // IMPORTANTE: caminhos relativos para o Electron carregar dist/index.html
  build: {
    outDir: 'dist',
  },
  server: {
    port: 5173,
  },
})
```

> **Por quê `base: './'`?** Quando o Electron carrega `dist/index.html` via `loadFile()`, os assets precisam usar caminhos relativos. Sem isso, o build de produção quebra com erro 404 nos assets.

- [ ] **Step 2: Testar build de produção**

```bash
npm run build
```

Esperado: `dist/index.html` gerado sem erros.

- [ ] **Step 3: Verificar que o modo dev ainda funciona**

```bash
npm run dev
```

Abrir `http://localhost:5173` no browser — app deve funcionar igual ao antes.

- [ ] **Step 4: Commit**

```bash
git add vite.config.js
git commit -m "chore(vite): set base './' for Electron production build"
```

---

## Chunk 2: Sidebar de Navegação Desktop

### Task 5: Criar `src/DesktopSidebar.jsx`

**Files:**
- Create: `src/DesktopSidebar.jsx`

Este componente substitui o `BottomNav` quando rodando no Electron. Usa as mesmas cores e temas já existentes (`useC()`, `useAccent()`).

- [ ] **Step 1: Criar `src/DesktopSidebar.jsx`**

```jsx
import { useState } from 'react'
import {
  Home, Calculator, Package, ShoppingBag, BookOpen, Tag,
  TrendingUp, Target, BarChart2, DollarSign, Calendar,
  Star, GitBranch, Zap, LineChart,
  Wrench, Shuffle, RefreshCw, Layers, Archive, List,
  ShoppingCart, Box, Activity, LayoutGrid,
  User, Settings, Database, MessageCircle,
  ChevronDown, ChevronRight,
} from 'lucide-react'

// Importa os mesmos hooks de tema já existentes em LucroDelivery.jsx
// useC e useAccent são exportados via Context — mas como são definidos internamente,
// vamos receber as cores como props para não criar dependência circular.

const GROUPS = [
  {
    id: 'principal',
    label: '🏠 Principal',
    items: [
      { id: 'dashboard', label: 'Dashboard', Icon: Home },
      { id: 'calculator', label: 'Calculadora', Icon: Calculator },
    ],
  },
  {
    id: 'cardapio',
    label: '📦 Cardápio',
    items: [
      { id: 'products', label: 'Produtos', Icon: Package },
      { id: 'combos', label: 'Combos', Icon: ShoppingBag },
      { id: 'recipes', label: 'Receitas', Icon: BookOpen },
      { id: 'categorias', label: 'Categorias', Icon: Tag },
      { id: 'fornecedores', label: 'Fornecedores', Icon: Layers },
    ],
  },
  {
    id: 'financas',
    label: '💰 Vendas & Finanças',
    items: [
      { id: 'vendas', label: 'Vendas', Icon: TrendingUp },
      { id: 'metas', label: 'Metas', Icon: Target },
      { id: 'historicoLucro', label: 'Histórico', Icon: BarChart2 },
      { id: 'cmv', label: 'CMV', Icon: DollarSign },
      { id: 'comparadorPeriodos', label: 'Comparador', Icon: Calendar },
      { id: 'resumoSemanal', label: 'Resumo Semanal', Icon: Activity },
    ],
  },
  {
    id: 'analises',
    label: '📊 Análises',
    items: [
      { id: 'scoreLoja', label: 'Score Loja', Icon: Star },
      { id: 'engenhariaCardapio', label: 'Eng. Cardápio', Icon: GitBranch },
      { id: 'centralAcoes', label: 'Central de Ações', Icon: Zap },
      { id: 'analise', label: 'Análise', Icon: LineChart },
    ],
  },
  {
    id: 'ferramentas',
    label: '🔧 Ferramentas',
    items: [
      { id: 'simulator', label: 'Simulador', Icon: Shuffle },
      { id: 'comparator', label: 'Comparador Prod.', Icon: Layers },
      { id: 'reajuste', label: 'Reajuste', Icon: RefreshCw },
      { id: 'precoCanais', label: 'Preço Canais', Icon: LayoutGrid },
      { id: 'estoque', label: 'Estoque', Icon: Archive },
      { id: 'producaoLote', label: 'Produção Lote', Icon: Box },
      { id: 'listaCompras', label: 'Lista Compras', Icon: ShoppingCart },
      { id: 'custoOp', label: 'Custo Op.', Icon: DollarSign },
      { id: 'multiCardapio', label: 'Multi Cardápio', Icon: List },
      { id: 'impactoInsumo', label: 'Impacto Insumo', Icon: Activity },
      { id: 'bulkRecalc', label: 'Recalc. em Lote', Icon: RefreshCw },
    ],
  },
  {
    id: 'config',
    label: '⚙️ Config',
    items: [
      { id: 'perfilNegocio', label: 'Perfil do Negócio', Icon: User },
      { id: 'settings', label: 'Configurações', Icon: Settings },
      { id: 'backup', label: 'Backup', Icon: Database },
      { id: 'iaConsultora', label: 'IA Consultora', Icon: MessageCircle },
    ],
  },
]

export function DesktopSidebar({ screen, nav, colors, accent, badges = {} }) {
  const C = colors
  const A = accent

  // Determinar qual grupo está ativo
  const activeGroup = GROUPS.find(g => g.items.some(i => i.id === screen))?.id

  // Grupos inicialmente expandidos: o grupo ativo + Principal
  const [expanded, setExpanded] = useState(() => {
    const initial = new Set(['principal'])
    if (activeGroup) initial.add(activeGroup)
    return initial
  })

  function toggleGroup(groupId) {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(groupId)) next.delete(groupId)
      else next.add(groupId)
      return next
    })
  }

  return (
    <div style={{
      width: 220,
      minWidth: 220,
      height: '100vh',
      background: C.isDark ? '#0f172a' : '#1e293b',
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
      overflowX: 'hidden',
      flexShrink: 0,
      position: 'sticky',
      top: 0,
      userSelect: 'none',
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 16px 12px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
      }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#fff', letterSpacing: '-0.3px' }}>
          🍕 Lucro Delivery
        </div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
          Precifique certo. Lucre de verdade.
        </div>
      </div>

      {/* Grupos */}
      <div style={{ flex: 1, padding: '8px 0' }}>
        {GROUPS.map(group => {
          const isExpanded = expanded.has(group.id)
          const groupBadge = group.items.reduce((sum, item) => sum + (badges[item.id] || 0), 0)

          return (
            <div key={group.id}>
              {/* Cabeçalho do grupo */}
              <button
                onClick={() => toggleGroup(group.id)}
                style={{
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  padding: '7px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  color: 'rgba(255,255,255,0.5)',
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                <span>{group.label}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  {groupBadge > 0 && (
                    <span style={{
                      background: '#dc2626',
                      color: '#fff',
                      fontSize: 10,
                      fontWeight: 800,
                      borderRadius: 999,
                      padding: '1px 5px',
                    }}>{groupBadge > 9 ? '9+' : groupBadge}</span>
                  )}
                  {isExpanded
                    ? <ChevronDown size={13} />
                    : <ChevronRight size={13} />
                  }
                </div>
              </button>

              {/* Itens do grupo */}
              {isExpanded && group.items.map(({ id, label, Icon }) => {
                const isActive = screen === id
                const badge = badges[id] || 0

                return (
                  <button
                    key={id}
                    onClick={() => nav(id)}
                    style={{
                      width: '100%',
                      background: isActive ? A.primary + '22' : 'none',
                      border: 'none',
                      borderLeft: isActive ? `3px solid ${A.primary}` : '3px solid transparent',
                      padding: '7px 16px 7px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      cursor: 'pointer',
                      color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
                      fontSize: 13,
                      fontWeight: isActive ? 600 : 400,
                      textAlign: 'left',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => {
                      if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
                    }}
                    onMouseLeave={e => {
                      if (!isActive) e.currentTarget.style.background = 'none'
                    }}
                  >
                    <Icon size={15} />
                    <span style={{ flex: 1 }}>{label}</span>
                    {badge > 0 && (
                      <span style={{
                        background: '#dc2626',
                        color: '#fff',
                        fontSize: 10,
                        fontWeight: 800,
                        borderRadius: 999,
                        padding: '1px 5px',
                      }}>{badge > 9 ? '9+' : badge}</span>
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>

      {/* Footer da sidebar */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        fontSize: 11,
        color: 'rgba(255,255,255,0.25)',
      }}>
        v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/DesktopSidebar.jsx
git commit -m "feat(desktop): add DesktopSidebar component with grouped navigation"
```

---

### Task 6: Integrar sidebar no `LucroDelivery.jsx`

**Files:**
- Modify: `src/LucroDelivery.jsx`

Há 3 alterações pontuais a fazer:

1. Importar `DesktopSidebar`
2. Detectar `isDesktop`
3. Envolver o layout em flex quando no desktop

- [ ] **Step 1: Adicionar import no topo do arquivo**

Localizar a linha com os imports (início do arquivo, após os imports do React/Lucide), e adicionar:

```js
import { DesktopSidebar } from './DesktopSidebar.jsx'
```

- [ ] **Step 2: Adicionar detecção de plataforma**

Dentro do componente `App()`, após a linha `const accentValue = getAccent(settings)` (próximo à linha 7536), adicionar:

```js
const isDesktop = typeof window !== 'undefined' && window.__ELECTRON__ === true
```

- [ ] **Step 3: Envolver layout com sidebar no desktop**

Em `src/LucroDelivery.jsx`, localizar exatamente a linha 7547 (início do `return` principal do `App()`):

```jsx
  return<ThemeCtx.Provider value={effectiveTheme}>
```

**Substituir as linhas 7547–7597 inteiras** (do `return` até o fechamento `}` do componente `App`) pelo bloco abaixo. Todo o conteúdo entre `{screen==="dashboard"&&...}` e `{toast&&...}` deve ser copiado integralmente do arquivo original — não remova nem reordene nenhuma linha de tela:

```jsx
  const C = effectiveTheme === "dark" ? CD : CL;
  const badges = calcNotifications(products, estoque, goals, sales);

  return<ThemeCtx.Provider value={effectiveTheme}>
    <AccentCtx.Provider value={accentValue}>
    <style>{FONT_STYLE(effectiveTheme==="dark")}</style>
    <div style={{
      background: C.bg,
      minHeight: "100vh",
      width: "100%",
      display: isDesktop ? "flex" : "block",
      overflowX: "hidden",
    }}>
      {isDesktop && (
        <DesktopSidebar
          screen={screen}
          nav={nav}
          colors={{...C, isDark: effectiveTheme === "dark"}}
          accent={accentValue}
          badges={badges}
        />
      )}
      <div style={{
        flex: 1,
        overflowY: isDesktop ? "auto" : undefined,
        overflowX: "hidden",
        minHeight: "100vh",
        paddingBottom: (!isDesktop && showNav) ? "calc(76px + env(safe-area-inset-bottom,16px))" : "0",
        position: "relative",
      }}>
        {/* ── INÍCIO: todas as linhas 7551–7591 do original, sem alteração ── */}
        {screen==="dashboard"&&<Dashboard products={products}combos={combos}history={history}nav={nav}settings={settings}goals={goals}sales={sales}estoque={estoque}/>}
        {screen==="calculator"&&<CalcScreen settings={settings}initialData={editing}recipes={recipes}allCats={allCats}onResult={handleCalcResult}nav={s=>{setEditing(null);nav(s);}}/>}
        {screen==="result"&&<ResultScreen inputs={calcInputs}result={calcResult}onSave={()=>saveProduct(calcInputs,calcResult)}nav={nav}onEdit={()=>nav("calculator")}saved={calcSaved}goals={goals}/>}
        {screen==="products"&&<ProductsScreen products={products}onEdit={p=>{setEditing(p);nav("calculator");}}onDelete={deleteProduct}onDuplicate={duplicateProduct}onFavorite={toggleFavorite}onArchive={toggleArchive}onDetail={p=>{setDetailProduct(p);nav("productDetail");}}nav={nav}/>}
        {screen==="productDetail"&&detailProduct&&<ProductDetailScreen product={products.find(x=>x.id===detailProduct.id)||detailProduct}history={history}priceHistory={priceHistory}onEdit={p=>{setEditing(p);nav("calculator");}}onDuplicate={p=>{duplicateProduct(p);nav("products");}}onFavorite={toggleFavorite}onArchive={toggleArchive}onDelete={id=>{deleteProduct(id);nav("products");}}onSaveObs={saveObsAndTags}onPromo={p=>{setPromoProduct(p);nav("promo");}}nav={nav}/>}
        {screen==="promo"&&(promoProduct?<PromoScreen product={products.find(x=>x.id===promoProduct.id)||promoProduct}onBack={()=>{setPromoProduct(null);nav(detailProduct?"productDetail":"products");}}/>:<PromoPickerScreen products={products}onPick={p=>{setPromoProduct(p);}}nav={nav}/>)}
        {screen==="bulkRecalc"&&<BulkRecalcScreen products={products}settings={settings}onRecalc={handleBulkRecalc}nav={nav}/>}
        {screen==="reajuste"&&<ReajusteScreen products={products}onReajuste={handleReajuste}nav={nav}/>}
        {screen==="analise"&&<AnaliseScreen products={products}nav={nav}/>}
        {screen==="menuExport"&&<MenuExportScreen products={products}settings={settings}nav={nav}/>}
        {screen==="metas"&&<MetasScreen products={products}goals={goals}onSaveGoal={handleSaveGoal}nav={nav}/>}
        {screen==="custoOp"&&<CustoOpScreen products={products}opCosts={opCosts}onSaveOpCosts={handleSaveOpCosts}nav={nav}/>}
        {screen==="recipes"&&<RecipesScreen recipes={recipes}suppliers={suppliers}onSave={saveRecipe}onDelete={deleteRecipe}nav={nav}/>}
        {screen==="combos"&&<CombosScreen combos={combos}products={products}settings={settings}onSave={saveCombo}onDelete={deleteCombo}nav={nav}/>}
        {screen==="simulator"&&<SimulatorScreen products={products}nav={nav}/>}
        {screen==="comparator"&&<ComparatorScreen products={products}nav={nav}/>}
        {screen==="history"&&<HistoryScreen history={history}nav={nav}/>}
        {screen==="settings"&&<SettingsScreen settings={settings}onSave={saveSettings}nav={nav}/>}
        {screen==="backup"&&<BackupScreen products={products}recipes={recipes}combos={combos}history={history}settings={settings}sales={sales}cardapios={cardapios}lotes={lotes}estoque={estoque}onImport={handleImport}onClearAll={handleClearAll}nav={nav}/>}
        {screen==="more"&&<MoreMenu nav={nav}settings={settings}onToggleTheme={toggleTheme}/>}
        {screen==="iaConsultora"&&<IAConsultoraScreen products={products}settings={settings}goals={goals}sales={sales}estoque={estoque}nav={nav}/>}
        {screen==="vendas"&&<VendasScreen products={products}sales={sales}goals={goals}onAddSale={handleAddSale}onDeleteSale={handleDeleteSale}nav={nav}/>}
        {screen==="anuncio"&&<AnuncioScreen products={products}settings={settings}nav={nav}/>}
        {screen==="listaCompras"&&<ListaComprasScreen products={products}recipes={recipes}nav={nav}/>}
        {screen==="cardapio"&&<CardapioScreen products={products}settings={settings}nav={nav}/>}
        {screen==="fornecedores"&&<FornecedoresScreen suppliers={suppliers}recipes={recipes}onSave={handleSaveSupplier}onDelete={handleDeleteSupplier}nav={nav}/>}
        {screen==="categorias"&&<CategoriasScreen customCategories={customCategories}onSave={handleSaveCustomCategory}onDelete={handleDeleteCustomCategory}nav={nav}/>}
        {screen==="cmv"&&<CMVScreen products={products}sales={sales}nav={nav}/>}
        {screen==="precoCanais"&&<PrecoCanaisScreen products={products}nav={nav}/>}
        {screen==="scoreLoja"&&<ScoreLojaScreen products={products}combos={combos}goals={goals}sales={sales}scoreHistory={scoreHistory}onSaveSnapshot={handleSaveScoreSnapshot}nav={nav}/>}
        {screen==="engenhariaCardapio"&&<EngenhariaCardapioScreen products={products}sales={sales}nav={nav}/>}
        {screen==="multiCardapio"&&<MultiCardapioScreen products={products}cardapios={cardapios}settings={settings}onSave={handleSaveCardapio}onDelete={handleDeleteCardapio}nav={nav}/>}
        {screen==="producaoLote"&&<ProducaoLoteScreen recipes={recipes}products={products}lotes={lotes}onSave={handleSaveLote}onDelete={handleDeleteLote}nav={nav}/>}
        {screen==="centralAcoes"&&<CentralAcoesScreen products={products}goals={goals}sales={sales}history={history}settings={settings}recipes={recipes}nav={nav}/>}
        {screen==="impactoInsumo"&&<ImpactoInsumoScreen products={products}recipes={recipes}nav={nav}/>}
        {screen==="estoque"&&<EstoqueScreen estoque={estoque}onSave={handleSaveEstoque}onDelete={handleDeleteEstoque}nav={nav}/>}
        {screen==="relatorio"&&<RelatorioScreen products={products}combos={combos}sales={sales}goals={goals}recipes={recipes}settings={settings}estoque={estoque}nav={nav}/>}
        {screen==="historicoLucro"&&<HistoricoLucroScreen sales={sales}goals={goals}nav={nav}/>}
        {screen==="comparadorPeriodos"&&<ComparadorPeriodosScreen sales={sales}nav={nav}/>}
        {screen==="perfilNegocio"&&<PerfilNegocioScreen settings={settings}onSave={saveSettings}nav={nav}/>}
        {screen==="resumoSemanal"&&<ResumoSemanalScreen products={products}sales={sales}goals={goals}estoque={estoque}nav={nav}/>}
        {/* ── FIM das telas originais ── */}
        {!isDesktop && showNav && <BottomNav screen={screen}nav={nav}badges={badges}/>}
        {toast&&<Toast msg={toast.msg}type={toast.type}onClose={()=>setToast(null)}/>}
      </div>
    </div>
    </AccentCtx.Provider>
  </ThemeCtx.Provider>;
}
```

> As linhas de telas acima são uma cópia exata das linhas 7551–7591 do arquivo original — verifique com o arquivo real antes de salvar para garantir que nenhuma tela foi omitida.

- [ ] **Step 4: Testar no Electron**

```bash
npm run electron:dev
```

Verificar:
- Sidebar aparece à esquerda
- Clicar em itens da sidebar navega para as telas corretas
- Título da tela muda no título da janela Windows
- No browser normal (`npm run dev`), bottom nav continua funcionando

- [ ] **Step 5: Atualizar título da janela ao navegar**

No `electron/main.cjs`, adicionar dentro de `setupIPC()`:

```js
ipcMain.handle('window:setTitle', async (_event, title) => {
  mainWindow?.setTitle(title)
})
```

No `electron/preload.cjs`, adicionar dentro do `exposeInMainWorld('electronAPI', {...})`:

```js
setWindowTitle: (title) => ipcRenderer.invoke('window:setTitle', title),
```

No `src/LucroDelivery.jsx`, dentro da função `nav()` (próximo da linha 7344), adicionar após `setScreen(s)`:

```js
if (window.electronAPI?.setWindowTitle) {
  const screenLabels = {
    dashboard: 'Dashboard',
    calculator: 'Calculadora',
    result: 'Resultado',
    products: 'Produtos',
    productDetail: 'Detalhe do Produto',
    promo: 'Promoção',
    bulkRecalc: 'Recalcular em Lote',
    reajuste: 'Reajuste de Custos',
    analise: 'Análise',
    menuExport: 'Exportar Cardápio',
    metas: 'Metas',
    custoOp: 'Custo Operacional',
    recipes: 'Receitas',
    combos: 'Combos',
    simulator: 'Simulador',
    comparator: 'Comparador',
    history: 'Histórico',
    settings: 'Configurações',
    backup: 'Backup',
    iaConsultora: 'IA Consultora',
    vendas: 'Vendas',
    anuncio: 'Anúncio',
    listaCompras: 'Lista de Compras',
    cardapio: 'Cardápio',
    fornecedores: 'Fornecedores',
    categorias: 'Categorias',
    cmv: 'CMV',
    precoCanais: 'Preço por Canais',
    scoreLoja: 'Score da Loja',
    engenhariaCardapio: 'Engenharia de Cardápio',
    multiCardapio: 'Multi Cardápio',
    producaoLote: 'Produção em Lote',
    centralAcoes: 'Central de Ações',
    impactoInsumo: 'Impacto de Insumos',
    estoque: 'Estoque',
    relatorio: 'Relatório',
    historicoLucro: 'Histórico de Lucro',
    comparadorPeriodos: 'Comparador de Períodos',
    perfilNegocio: 'Perfil do Negócio',
    resumoSemanal: 'Resumo Semanal',
    more: 'Mais',
  }
  window.electronAPI.setWindowTitle(`Lucro Delivery — ${screenLabels[s] || s}`)
}
```

- [ ] **Step 6: Commit**

```bash
git add src/LucroDelivery.jsx
git commit -m "feat(desktop): integrate DesktopSidebar into App layout"
```

---

## Chunk 3: Funcionalidades Nativas Windows

### Task 7: Diálogos nativos de arquivo no Backup

**Files:**
- Modify: `src/LucroDelivery.jsx` (função `BackupScreen`)

A `BackupScreen` já tem lógica de exportar/importar JSON. No Electron, vamos redirecionar para os diálogos nativos.

- [ ] **Step 1: Localizar a função de exportar backup na BackupScreen**

Na `BackupScreen` (~linha 3204), encontrar o trecho que cria o download:

```js
// Algo como:
const blob = new Blob([JSON.stringify(data)], {type: 'application/json'})
const url = URL.createObjectURL(blob)
const a = document.createElement('a')
a.href = url
a.download = 'lucro-backup.json'
a.click()
```

- [ ] **Step 2: Substituir por lógica condicional**

```js
async function exportarBackup(data) {
  const json = JSON.stringify(data, null, 2)

  if (window.__ELECTRON__ && window.electronAPI) {
    // Diálogo nativo do Windows
    const result = await window.electronAPI.showSaveDialog({
      title: 'Salvar Backup',
      defaultPath: `lucro-backup-${new Date().toISOString().slice(0,10)}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    })
    if (!result.canceled && result.filePath) {
      await window.electronAPI.saveFile(result.filePath, json)
      // Mostrar notificação nativa
      window.electronAPI.showNotification('Lucro Delivery', 'Backup exportado com sucesso!')
    }
  } else {
    // Comportamento web original
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lucro-backup-${new Date().toISOString().slice(0,10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }
}
```

- [ ] **Step 3: Fazer o mesmo para importar backup**

Encontrar o `<input type="file">` de importação e adicionar lógica condicional:

```js
async function abrirBackup() {
  if (window.__ELECTRON__ && window.electronAPI) {
    const result = await window.electronAPI.showOpenDialog({
      title: 'Abrir Backup',
      filters: [{ name: 'JSON', extensions: ['json'] }],
      properties: ['openFile'],
    })
    if (!result.canceled && result.filePaths.length > 0) {
      const content = await window.electronAPI.readFile(result.filePaths[0])
      const data = JSON.parse(content)
      onImport(data)
    }
  } else {
    // Aciona o <input type="file"> existente
    document.getElementById('backup-file-input').click()
  }
}
```

- [ ] **Step 4: Testar backup no Electron**

```bash
npm run electron:dev
```

Navegar para Backup → Exportar → verificar que abre diálogo nativo do Windows → salvar → verificar arquivo criado.

- [ ] **Step 5: Commit**

```bash
git add src/LucroDelivery.jsx
git commit -m "feat(desktop): use native file dialogs for backup in Electron"
```

---

### Task 8: Navegação via menu nativo + notificação de estoque

**Files:**
- Modify: `src/LucroDelivery.jsx` (App component)

- [ ] **Step 1: Ouvir eventos de navegação do menu nativo**

Dentro do `App()` component, adicionar um `useEffect` para escutar navegação vinda do menu nativo:

```js
useEffect(() => {
  if (!window.electronAPI) return

  window.electronAPI.onNavigate((screenName) => {
    nav(screenName)
  })

  return () => {
    window.electronAPI.removeAllListeners('navigate')
  }
}, []) // eslint-disable-line react-hooks/exhaustive-deps
```

- [ ] **Step 2: Verificar que atalhos do menu funcionam**

```bash
npm run electron:dev
```

Testar:
- `Ctrl+N` → vai para Calculadora
- `Ctrl+B` → vai para Backup
- Menu "Dados > Backup" → vai para Backup

- [ ] **Step 3: Adicionar notificação nativa para estoque vencendo**

Na lógica de carregamento dos dados (após carregar `estoque`), adicionar verificação:

```js
// Após carregar estoque, verificar itens vencendo
if (est?.length > 0 && window.electronAPI) {
  const hoje = new Date()
  const vencendo = est.filter(item => {
    if (!item.validade) return false
    const validade = new Date(item.validade)
    const diasRestantes = Math.ceil((validade - hoje) / (1000 * 60 * 60 * 24))
    return diasRestantes <= 3 && diasRestantes >= 0
  })
  const vencidos = est.filter(item => {
    if (!item.validade) return false
    return new Date(item.validade) < hoje
  })

  if (vencidos.length > 0) {
    window.electronAPI.showNotification(
      'Lucro Delivery — Estoque',
      `${vencidos.length} item(ns) vencido(s) no estoque!`
    )
  } else if (vencendo.length > 0) {
    window.electronAPI.showNotification(
      'Lucro Delivery — Estoque',
      `${vencendo.length} item(ns) vencendo em até 3 dias.`
    )
  }
}
```

- [ ] **Step 4: Testar notificação**

Adicionar um item de estoque com data de validade vencida via app → reiniciar o Electron → verificar que notificação aparece no Action Center do Windows.

- [ ] **Step 5: Commit**

```bash
git add src/LucroDelivery.jsx
git commit -m "feat(desktop): native menu navigation and stock expiry notifications"
```

---

## Chunk 4: Auto-updater + Banner de Atualização

### Task 9: Componente de banner de atualização

**Files:**
- Modify: `src/LucroDelivery.jsx`

- [ ] **Step 1: Adicionar state para atualização disponível**

No `App()` component:

```js
const [updateInfo, setUpdateInfo] = useState(null)      // { version } quando disponível
const [updateReady, setUpdateReady] = useState(false)   // true quando baixado e pronto
```

- [ ] **Step 2: Escutar eventos do auto-updater**

No mesmo `useEffect` de navegação (Task 8, Step 1), adicionar:

```js
if (window.electronAPI?.onUpdateAvailable) {
  window.electronAPI.onUpdateAvailable((info) => {
    setUpdateInfo(info)
  })
  window.electronAPI.onUpdateDownloaded((info) => {
    setUpdateReady(true)
    setUpdateInfo(info)
  })
}
```

Cleanup no return:
```js
window.electronAPI.removeAllListeners('update-available')
window.electronAPI.removeAllListeners('update-downloaded')
```

- [ ] **Step 3: Adicionar banner de atualização no JSX**

Logo após `<style>{FONT_STYLE(...)}</style>`, antes das telas, adicionar:

```jsx
{updateReady && (
  <div style={{
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
    background: '#16a34a', color: '#fff',
    padding: '10px 20px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    fontSize: 13, fontWeight: 600,
    boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
  }}>
    <span>✅ Nova versão {updateInfo?.version} pronta! Reinicie para instalar.</span>
    <button
      onClick={() => window.electronAPI.installUpdate()}
      style={{
        background: '#fff', color: '#16a34a', border: 'none',
        borderRadius: 8, padding: '5px 14px', fontWeight: 700,
        cursor: 'pointer', fontSize: 12,
      }}
    >
      Reiniciar agora
    </button>
  </div>
)}
{!updateReady && updateInfo && (
  <div style={{
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
    background: '#2563eb', color: '#fff',
    padding: '8px 20px',
    display: 'flex', alignItems: 'center', gap: 8,
    fontSize: 12,
  }}>
    <span>⬇️ Baixando atualização {updateInfo?.version}...</span>
  </div>
)}
```

- [ ] **Step 4: Verificar que o banner não aparece no modo web**

Como `window.electronAPI` não existe no browser, os listeners nunca disparam — o banner nunca aparece fora do Electron. Confirmar isso abrindo `npm run dev` no browser.

- [ ] **Step 5: Commit**

```bash
git add src/LucroDelivery.jsx
git commit -m "feat(desktop): add update available banner for auto-updater"
```

---

## Chunk 5: Build & Distribuição

### Task 10: Configurar `electron-builder`

**Files:**
- Create: `electron-builder.yml`

- [ ] **Step 1: Criar `electron-builder.yml`**

```yaml
appId: br.com.lucrodelivery
productName: Lucro Delivery
copyright: Copyright © 2026 Lucro Delivery

directories:
  output: dist-electron

files:
  - dist/**/*
  - electron/**/*
  - public/icon-512.png
  - public/icon-192.png
  - package.json
  - node_modules/**/*

win:
  target:
    - target: nsis
      arch: [x64]
    - target: msi
      arch: [x64]
    - target: portable
      arch: [x64]
  icon: public/icon-512.png

nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  installerIcon: public/icon-512.png
  uninstallerIcon: public/icon-512.png
  installerHeaderIcon: public/icon-512.png
  createDesktopShortcut: true
  createStartMenuShortcut: true
  shortcutName: Lucro Delivery

publish:
  provider: github
  owner: GITHUB_OWNER_PLACEHOLDER
  repo: lucro-delivery
```

- [ ] **Step 2: Adicionar versão no `package.json`**

Verificar que `package.json` tem `"version": "1.0.0"` (se estiver `"0.0.0"`, atualizar):
```json
{
  "version": "1.0.0"
}
```

- [ ] **Step 3: Substituir o placeholder do GitHub antes do build**

Editar `electron-builder.yml` e substituir `GITHUB_OWNER_PLACEHOLDER` pelo nome real de usuário ou organização do GitHub onde o repositório será hospedado. Por exemplo, se a URL for `github.com/joao/lucro-delivery`, o valor é `joao`.

```bash
# Verificar que o placeholder foi substituído (deve retornar vazio):
grep "GITHUB_OWNER_PLACEHOLDER" electron-builder.yml
```

Esperado: nenhuma saída — placeholder não existe mais no arquivo. **Não avançar para o Step 4 sem confirmar isso.**

- [ ] **Step 4: Testar o build**

```bash
npm run electron:build
```

Esperado: pasta `dist-electron/` criada com:
- `Lucro Delivery Setup 1.0.0.exe`
- `Lucro Delivery Setup 1.0.0.msi`
- `Lucro Delivery 1.0.0.exe` (portátil)

> **Atenção:** O build pode demorar 5–15 minutos na primeira vez (baixa o Electron e ferramentas de build).

- [ ] **Step 5: Testar o installer**

Executar `dist-electron/Lucro Delivery Setup 1.0.0.exe`:
- Instala em `C:\Program Files\Lucro Delivery\`
- Cria ícone no Desktop e Menu Iniciar
- Abre o app após instalação
- Aparece em "Adicionar ou remover programas"

- [ ] **Step 6: Commit**

```bash
git add electron-builder.yml package.json
git commit -m "feat(electron): add electron-builder config for Windows installer"
```

---

### Task 11: Adicionar `.gitignore` para arquivos de build

**Files:**
- Modify: `.gitignore`

- [ ] **Step 1: Adicionar entradas ao `.gitignore`**

Abrir `.gitignore` e adicionar ao final:

```
# Electron build output
dist-electron/

# Superpowers brainstorming mockups
.superpowers/
```

- [ ] **Step 2: Commit**

```bash
git add .gitignore
git commit -m "chore: ignore dist-electron and .superpowers in git"
```

---

## Resumo de Arquivos

| Arquivo | Ação | Responsabilidade |
|---|---|---|
| `electron/main.cjs` | Criar | Janela, tray, menu nativo, IPC, auto-updater |
| `electron/preload.cjs` | Criar | Ponte segura Electron ↔ React via contextBridge |
| `src/DesktopSidebar.jsx` | Criar | Sidebar de navegação para modo desktop |
| `src/LucroDelivery.jsx` | Modificar | Detectar isDesktop, integrar sidebar, diálogos nativos, banner de update |
| `vite.config.js` | Modificar | Adicionar `base: './'` para build do Electron |
| `package.json` | Modificar | Campo `main`, scripts `electron:*`, dependências |
| `electron-builder.yml` | Criar | Configuração do installer Windows |
| `.gitignore` | Modificar | Ignorar `dist-electron/` e `.superpowers/` |

## Verificação Final

Após completar todos os chunks, verificar:

- [ ] `npm run dev` — app web funciona igual ao antes (sem sidebar, com bottom nav)
- [ ] `npm run electron:dev` — app abre no Electron com sidebar, tray, menu nativo
- [ ] Backup exporta com diálogo nativo no Electron, com `<input>` no browser
- [ ] `Ctrl+B` abre tela de Backup
- [ ] `Ctrl+N` abre Calculadora
- [ ] Fechar janela minimiza para tray (não fecha)
- [ ] `npm run electron:build` gera installers em `dist-electron/`
- [ ] Installer `.exe` instala e cria ícone no Desktop
