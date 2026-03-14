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

  const activeGroup = GROUPS.find(g => g.items.some(i => i.id === screen))?.id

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

      {/* Footer */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        fontSize: 11,
        color: 'rgba(255,255,255,0.25)',
      }}>
        v1.0.0
      </div>
    </div>
  )
}
