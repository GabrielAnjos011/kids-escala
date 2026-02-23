import { useState, useMemo } from 'react'
import { buildWeeks, isPast } from '../utils/schedule'
import { MESES } from '../constants'
import styles from '../styles/Modal.module.css'
import exStyles from '../styles/ExportModal.module.css'

/**
 * Modal for choosing which sessions to include in the HTML export.
 * Options: all, current week, or manual selection.
 */
export default function ExportModal({ palette, tabs, viewMonth, viewYear, onConfirm, onCancel }) {
  const weeks = useMemo(() => buildWeeks(tabs), [tabs])

  // Find current week key
  const today     = new Date(); today.setHours(0,0,0,0)
  const thisWeek  = weeks.find(w => w.tabs.some(t => {
    const d = new Date(t.date); d.setHours(0,0,0,0)
    return d >= today
  })) ?? weeks[0]

  const [mode,         setMode]         = useState('all')        // 'all' | 'week' | 'custom'
  const [selectedWeek, setSelectedWeek] = useState(thisWeek?.key ?? null)
  const [selected,     setSelected]     = useState(new Set(tabs.map(t => t.key)))

  function toggleTab(key) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  function toggleAll(keys) {
    setSelected(prev => {
      const next = new Set(prev)
      const allOn = keys.every(k => next.has(k))
      keys.forEach(k => allOn ? next.delete(k) : next.add(k))
      return next
    })
  }

  function getExportTabs() {
    if (mode === 'all')    return tabs
    if (mode === 'week')   return weeks.find(w => w.key === selectedWeek)?.tabs ?? []
    return tabs.filter(t => selected.has(t.key))
  }

  const exportTabs  = getExportTabs()
  const exportCount = exportTabs.length

  return (
    <div className={styles.overlay}>
      <div className={styles.dialog} style={{ width: 480, maxWidth: '95vw' }}>
        <h2 className={styles.title} style={{ color: palette.bg }}>
          ⬇ Exportar Escala
        </h2>
        <p style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 18, lineHeight: 1.5 }}>
          {MESES[viewMonth]} {viewYear} · Escolha quais sessões incluir no arquivo
        </p>

        {/* Mode selector */}
        <div className={exStyles.modeRow}>
          {[
            { id: 'all',    label: '📋 Todas as datas',    sub: `${tabs.length} sessões` },
            { id: 'week',   label: '📆 Semana atual',      sub: thisWeek ? thisWeek.label : '—' },
            { id: 'custom', label: '✏️ Personalizado',     sub: 'Escolha sessão por sessão' },
          ].map(opt => (
            <button
              key={opt.id}
              className={`${exStyles.modeBtn} ${mode === opt.id ? exStyles.modeBtnActive : ''}`}
              onClick={() => setMode(opt.id)}
              style={mode === opt.id ? { borderColor: palette.accent, background: palette.accent + '15' } : {}}
            >
              <span className={exStyles.modeBtnLabel}>{opt.label}</span>
              <span className={exStyles.modeBtnSub}>{opt.sub}</span>
            </button>
          ))}
        </div>

        {/* Week selector (mode=week) */}
        {mode === 'week' && weeks.length > 1 && (
          <div className={exStyles.weekSelect}>
            <label className={exStyles.fieldLabel}>Escolher semana:</label>
            <div className={exStyles.weekBtns}>
              {weeks.map(w => (
                <button
                  key={w.key}
                  className={`${exStyles.weekBtn} ${selectedWeek === w.key ? exStyles.weekBtnActive : ''}`}
                  onClick={() => setSelectedWeek(w.key)}
                  style={selectedWeek === w.key ? { background: palette.bg, color: '#fff' } : {}}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Custom selector (mode=custom) */}
        {mode === 'custom' && (
          <div className={exStyles.customList}>
            <label className={exStyles.fieldLabel}>Selecionar sessões:</label>
            {weeks.map(week => (
              <div key={week.key} className={exStyles.weekGroup}>
                <div className={exStyles.weekGroupHeader}>
                  <button
                    className={exStyles.weekToggle}
                    onClick={() => toggleAll(week.tabs.map(t => t.key))}
                    style={{ color: palette.bg }}
                  >
                    {week.tabs.every(t => selected.has(t.key)) ? '☑' : '☐'} {week.label}
                  </button>
                </div>
                {week.tabs.map(tab => {
                  const past = isPast(tab.date)
                  return (
                    <label key={tab.key} className={exStyles.tabRow}>
                      <input
                        type="checkbox"
                        checked={selected.has(tab.key)}
                        onChange={() => toggleTab(tab.key)}
                        style={{ accentColor: palette.accent }}
                      />
                      <span className={exStyles.tabLabel} style={past ? { opacity: 0.55 } : {}}>
                        {tab.label}
                        {past && <span className={exStyles.pastChip}>passado</span>}
                      </span>
                    </label>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className={exStyles.footer}>
          <span className={exStyles.count}>
            {exportCount === 0
              ? '⚠️ Nenhuma sessão selecionada'
              : `${exportCount} sessão${exportCount > 1 ? 'ões' : ''} será${exportCount > 1 ? 'ão' : ''} exportada${exportCount > 1 ? 's' : ''}`
            }
          </span>
          <div className={styles.actions} style={{ margin: 0 }}>
            <button className={styles.cancelBtn} onClick={onCancel}>Cancelar</button>
            <button
              className={styles.confirmBtn}
              onClick={() => exportCount > 0 && onConfirm(exportTabs)}
              style={{
                background: exportCount > 0 ? palette.bg : '#d1d5db',
                cursor: exportCount > 0 ? 'pointer' : 'not-allowed',
              }}
              disabled={exportCount === 0}
            >
              ⬇ Exportar {exportCount > 0 ? `(${exportCount})` : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
