# Lucro Delivery — Versão Windows (Electron)

**Data:** 2026-03-13
**Status:** Aprovado
**Plataforma alvo:** Windows 10/11 (64-bit)

---

## Objetivo

Transformar o Lucro Delivery (atualmente web + Android) em um aplicativo desktop Windows nativo, com installer profissional, funcionalidades nativas do sistema operacional e experiência de layout adaptada para telas grandes.

---

## Tecnologia Escolhida

**Electron** — wrapper nativo que embute o Chromium e Node.js. Permite reutilizar 100% do código React existente sem reescrever nenhuma tela.

Alternativas consideradas e descartadas:
- **Tauri** — mais leve, mas exige Rust no processo de build
- **PWA instalável** — não entrega installer .exe/.msi nem funcionalidades nativas

---

## Arquitetura

### Estrutura de diretórios

```
lucro-delivery/
├── src/                        ← código React atual (sem mudança)
│   ├── LucroDelivery.jsx
│   ├── top.jsx
│   └── main.jsx
├── electron/                   ← NOVO: processo principal Electron
│   ├── main.js                 ← janela, menu nativo, tray, IPC handlers
│   └── preload.js              ← ponte segura Electron ↔ React (contextBridge)
├── android/                    ← Capacitor Android (sem mudança)
├── public/                     ← assets estáticos (sem mudança)
├── docs/
│   └── superpowers/specs/
├── package.json                ← adicionar dependências Electron
└── vite.config.js              ← ajuste para suportar modo Electron
```

### Dependências a adicionar

```json
{
  "devDependencies": {
    "electron": "^32.x",
    "electron-builder": "^25.x",
    "concurrently": "^9.x",
    "wait-on": "^8.x"
  },
  "dependencies": {
    "electron-updater": "^6.x"
  }
}
```

### Scripts npm

```json
{
  "scripts": {
    "dev": "vite",
    "electron:dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "electron:build": "vite build && electron-builder --win",
    "build": "vite build"
  }
}
```

### Detecção de plataforma no React

O `preload.js` injeta `window.__ELECTRON__ = true` via `contextBridge`. O React usa isso para decidir qual componente de navegação renderizar:

```js
const isDesktop = window.__ELECTRON__ === true
```

- `isDesktop === true` → renderiza Sidebar
- `isDesktop === false` → renderiza bottom tab bar atual (mobile/web)

O código mobile permanece intacto para o build Android.

---

## Navegação Desktop — Sidebar

### Layout da janela

- **Sidebar:** 220px de largura, fixa à esquerda, fundo escuro
- **Área de conteúdo:** largura restante, scroll independente
- **Tamanho mínimo da janela:** 900 × 600px
- **Título da janela:** `Lucro Delivery — [nome da tela atual]`

### Grupos da sidebar (colapsáveis)

| Grupo | Telas |
|---|---|
| 🏠 Principal | Dashboard, Calculadora, Resultado |
| 📦 Cardápio | Produtos, Combos, Receitas, Categorias |
| 💰 Vendas & Finanças | Vendas, Metas, Histórico, CMV, Comparador de Períodos |
| 📊 Análises | Score Loja, Engenharia Cardápio, Central de Ações, Análise |
| 🔧 Ferramentas | Simulador, Comparador, Reajuste, Preço Canais, Estoque, Produção em Lote, Lista de Compras, Custo Op, Multi Cardápio |
| ⚙️ Config | Perfil do Negócio, Configurações, Backup, IA Consultora |

---

## Funcionalidades Nativas Windows

### 1. Ícone na bandeja do sistema (System Tray)

- Ícone do app na área de notificação (canto inferior direito do Windows)
- Menu de contexto (clique direito): _Abrir_, _Dashboard_, _Sair_
- Fechar a janela minimiza para a bandeja (não encerra o processo)
- Duplo clique no ícone restaura a janela

### 2. Notificações nativas

- Alerta de estoque vencendo (usa a lógica existente de `EstoqueScreen`)
- Notificação ao concluir exportação de relatório ou cardápio
- Aparece como notificação real do Windows (Action Center / toast)

### 3. Diálogos nativos de arquivo

- Backup: botão "Exportar" abre `dialog.showSaveDialog()` nativo
- Restaurar: botão "Importar" abre `dialog.showOpenDialog()` nativo
- Exportar relatório/cardápio HTML: "Salvar como..." nativo
- Substitui `<input type="file">` e `URL.createObjectURL()` do browser

### 4. Auto-updater

- Ao iniciar, verifica nova versão via GitHub Releases
- Exibe notificação discreta: "Nova versão disponível — clique para instalar"
- Download e instalação em background via `electron-updater`
- Reinicia automaticamente após atualização (com confirmação do usuário)

### 5. Menu nativo da janela

Barra de menu padrão Windows:

| Menu | Itens |
|---|---|
| Arquivo | Novo cálculo, Exportar relatório, Sair |
| Dados | Backup, Restaurar, Limpar histórico |
| Ajuda | Sobre, Verificar atualizações |

Atalhos de teclado:
- `Ctrl+B` → Backup
- `Ctrl+,` → Configurações
- `Ctrl+N` → Nova calculadora
- `F5` → Recarregar (apenas em dev)

---

## Camada de Dados

**Sem migração.** O IndexedDB funciona nativamente no Electron (mesmo engine Chromium). Todo o código existente de `dbGet()`, `dbPut()`, `dbDelete()`, `dbClear()` continua sem alteração.

**Localização dos dados no Windows:**
```
C:\Users\[usuario]\AppData\Roaming\LucroDelivery\
```

**Vantagens no desktop em relação ao browser:**
- Sem limite de quota de armazenamento do browser
- Dados não são apagados ao "limpar cache" do navegador
- Isolado por usuário do sistema operacional

**Migração web → desktop:** o usuário exporta JSON pelo Backup existente e importa na versão desktop. Sem mudança no formato.

---

## Build & Distribuição

### Arquivos gerados

| Arquivo | Descrição |
|---|---|
| `Lucro Delivery Setup 1.0.0.exe` | Installer NSIS (clique e instala) |
| `Lucro Delivery Setup 1.0.0.msi` | Installer MSI (ambientes corporativos) |
| `Lucro Delivery 1.0.0.exe` | Portátil (roda sem instalar) |

### Experiência de instalação

- Ícone no Desktop e no Menu Iniciar após instalar
- Aparece em "Adicionar ou remover programas" (desinstala limpo)
- App ID: `br.com.lucrodelivery` (consistente com Android)
- Tamanho estimado do installer: ~130–160 MB

### Infraestrutura de distribuição

- **GitHub Releases** (gratuito) para hospedar os arquivos de instalação
- Auto-updater configurado para buscar releases no mesmo repositório
- Comando de build: `npm run electron:build`

---

## Compatibilidade entre Plataformas

| Plataforma | Responsável | Código React |
|---|---|---|
| Web (browser) | Vite | Compartilhado |
| Android | Capacitor | Compartilhado |
| Windows | Electron | Compartilhado |

O mesmo `src/` serve as três plataformas. Diferenças de comportamento são tratadas com detecção de contexto (`window.__ELECTRON__`, `Capacitor.isNativePlatform()`).

---

## Fora de Escopo

- macOS e Linux (fase futura)
- Backend/servidor — app continua 100% offline
- Sincronização entre dispositivos
- Microsoft Store
