import { MESES } from '../constants'
import { isPast } from '../utils/schedule'
import Button from './Button'
import PaletteEditor from './PaletteEditor'
import styles from '../styles/Header.module.css'

const STATUS_DOT = {
  completo: '🟢',
  parcial:  '🟡',
  vazio:    '⚫',
}

export default function Header({
  palette,
  defaultPalette,
  isCustomPalette,
  viewMonth,
  viewYear,
  tabs,
  activeTab,
  tabStatuses,
  isCurrentMonth,
  onPrevMonth,
  onNextMonth,
  onGoToToday,
  onTabChange,
  onRemoveEvento,
  onAddEvento,
  onWeekView,
  onExport,
  onChangePaletteBg,
  onChangePaletteAccent,
  onResetPalette,
}) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <header className={styles.header} style={{ background: palette.bg }}>
      <div className={styles.inner}>

        {/* Top row */}
        <div className={styles.top}>
          <div className={styles.brand}>
            <p className={styles.eyebrow}>Escala Mensal</p>
            <h1>
              <span style={{ color: palette.accent }}>✦</span>{' '}
              Kids Lírio Parelheiros
            </h1>
          </div>

          <div className={styles.actions}>
            <div className={styles.monthNav}>
              <Button color={palette.accent} onClick={onPrevMonth}>‹</Button>
              <div className={styles.monthLabelWrap}>
                <span className={styles.monthLabel}>
                  {MESES[viewMonth]} {viewYear}
                </span>
                {!isCurrentMonth && (
                  <button
                    className={styles.todayBtn}
                    onClick={onGoToToday}
                    title="Voltar ao mês atual"
                    style={{ borderColor: palette.accent, color: palette.accent }}
                  >
                    Hoje
                  </button>
                )}
              </div>
              <Button color={palette.accent} onClick={onNextMonth}>›</Button>
            </div>

            <PaletteEditor
              palette={palette}
              defaultPalette={defaultPalette}
              isCustom={isCustomPalette}
              onChangeBg={onChangePaletteBg}
              onChangeAccent={onChangePaletteAccent}
              onReset={onResetPalette}
            />

            <Button color={palette.accent} onClick={onWeekView}>
              📆 Semana
            </Button>
            <Button color={palette.accent} filled onClick={onAddEvento}>
              + Evento
            </Button>
            <Button color="#22c55e" filled onClick={onExport}>
              ⬇ Exportar
            </Button>
          </div>
        </div>

        {/* Tabs row */}
        <nav className={styles.tabs}>
          {tabs.length === 0 ? (
            <span className={styles.emptyTabs}>Nenhuma data neste mês</span>
          ) : (
            tabs.map(tab => {
              const isActive = activeTab === tab.key
              const dot      = STATUS_DOT[tabStatuses[tab.key]] ?? '⚫'
              const past     = isPast(tab.date)

              return (
                <button
                  key={tab.key}
                  className={`${styles.tab} ${isActive ? styles.active : ''} ${past ? styles.pastTab : ''}`}
                  onClick={() => onTabChange(tab.key)}
                  style={{
                    background: isActive ? '#f0f2f5' : 'transparent',
                    color:      isActive ? palette.bg : '#fff',
                  }}
                  title={past ? '⚠️ Esta data já passou' : undefined}
                >
                  <span className={styles.dot}>{dot}</span>
                  {tab.label}
                  {past && !isActive && (
                    <span className={styles.pastBadge}>passado</span>
                  )}
                  {tab.type === 'evento' && (
                    <button
                      className={styles.removeEvento}
                      onClick={e => { e.stopPropagation(); onRemoveEvento(tab.eventoId) }}
                      title="Remover evento"
                    >
                      ✕
                    </button>
                  )}
                </button>
              )
            })
          )}
        </nav>

        {/* Past date warning banner — shown when active tab is in the past */}
        {(() => {
          const activeTabObj = tabs.find(t => t.key === activeTab)
          if (!activeTabObj || !isPast(activeTabObj.date)) return null
          return (
            <div className={styles.pastBanner}>
              ⚠️ Esta sessão já passou — você ainda pode editar a escala normalmente.
            </div>
          )
        })()}

      </div>
    </header>
  )
}
