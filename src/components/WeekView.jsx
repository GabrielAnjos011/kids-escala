import { useState } from 'react'
import { buildWeeks, initSlots } from '../utils/schedule'
import { AREAS } from '../constants'
import styles from '../styles/WeekView.module.css'

/**
 * Week overview: shows all sessions of the week side-by-side with
 * a volunteer checklist per area. Helps comparing schedules across sessions.
 */
export default function WeekView({ tabs, schedule, palette, getLimit, onClose, onGoToTab }) {
  const weeks  = buildWeeks(tabs)
  const [activeWeek, setActiveWeek] = useState(weeks[0]?.key ?? null)
  const [checked, setChecked]       = useState({}) // { `${tabKey}:${areaId}:${idx}`: bool }

  const week = weeks.find(w => w.key === activeWeek)

  function getSlots(tabKey) {
    return schedule[tabKey] || initSlots()
  }

  function toggleCheck(tabKey, areaId, idx) {
    const k = `${tabKey}:${areaId}:${idx}`
    setChecked(prev => ({ ...prev, [k]: !prev[k] }))
  }

  function isChecked(tabKey, areaId, idx) {
    return !!checked[`${tabKey}:${areaId}:${idx}`]
  }

  // Collect all unique volunteers across the week for the summary row
  function getWeekVolunteers(wk) {
    const set = new Set()
    wk.tabs.forEach(tab => {
      const slots = getSlots(tab.key)
      AREAS.forEach(a => { (slots[a.id] || []).forEach(n => set.add(n)) })
    })
    return [...set].sort()
  }

  if (weeks.length === 0) {
    return (
      <div className={styles.overlay}>
        <div className={styles.modal}>
          <div className={styles.header} style={{ background: palette.bg }}>
            <span className={styles.title}>📆 Visão Semanal</span>
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          </div>
          <div className={styles.empty}>Nenhuma sessão encontrada neste mês.</div>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>

        {/* Modal header */}
        <div className={styles.header} style={{ background: palette.bg }}>
          <span className={styles.title}>📆 Visão Semanal</span>
          <div className={styles.weekTabs}>
            {weeks.map(w => (
              <button
                key={w.key}
                className={`${styles.weekTab} ${activeWeek === w.key ? styles.weekTabActive : ''}`}
                onClick={() => setActiveWeek(w.key)}
                style={activeWeek === w.key ? { background: '#fff', color: palette.bg } : {}}
              >
                {w.label}
              </button>
            ))}
          </div>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Content */}
        {week && (
          <div className={styles.content}>

            {/* Sessions grid */}
            <div
              className={styles.sessionsGrid}
              style={{ gridTemplateColumns: `repeat(${week.tabs.length}, minmax(220px, 1fr))` }}
            >
              {week.tabs.map(tab => {
                const slots = getSlots(tab.key)
                let filled  = 0
                let total   = 0
                AREAS.forEach(a => {
                  filled += (slots[a.id] || []).length
                  total  += getLimit(tab.key, a.id)
                })
                const isComplete = filled === total && total > 0

                return (
                  <div key={tab.key} className={styles.sessionCol}>
                    {/* Session header */}
                    <div
                      className={styles.sessionHeader}
                      style={{ background: isComplete ? '#16a34a' : palette.bg }}
                    >
                      <span className={styles.sessionLabel}>{tab.label}</span>
                      <div className={styles.sessionMeta}>
                        <span className={styles.sessionCount}>
                          {filled}/{total}
                        </span>
                        <button
                          className={styles.goToBtn}
                          onClick={() => { onGoToTab(tab.key); onClose() }}
                          title="Abrir esta sessão"
                        >
                          ✏️
                        </button>
                      </div>
                    </div>

                    {/* Areas */}
                    {AREAS.map(area => {
                      const pessoas = slots[area.id] || []
                      const limit   = getLimit(tab.key, area.id)

                      return (
                        <div key={area.id} className={styles.areaBlock}>
                          <div
                            className={styles.areaLabel}
                            style={{ borderLeftColor: palette.accent }}
                          >
                            {area.emoji} {area.label}
                            <span
                              className={styles.areaCounter}
                              style={{
                                background: pessoas.length >= limit
                                  ? '#dcfce7'
                                  : pessoas.length === 0
                                  ? '#f3f4f6'
                                  : '#fef3c7',
                                color: pessoas.length >= limit
                                  ? '#16a34a'
                                  : pessoas.length === 0
                                  ? '#9ca3af'
                                  : '#92400e',
                              }}
                            >
                              {pessoas.length}/{limit}
                            </span>
                          </div>

                          <ul className={styles.volunteerList}>
                            {pessoas.length === 0 ? (
                              <li className={styles.emptySlot}>— Vazio —</li>
                            ) : (
                              pessoas.map((nome, idx) => {
                                const chk = isChecked(tab.key, area.id, idx)
                                return (
                                  <li
                                    key={idx}
                                    className={`${styles.volunteerItem} ${chk ? styles.checked : ''}`}
                                    onClick={() => toggleCheck(tab.key, area.id, idx)}
                                  >
                                    <span
                                      className={styles.checkbox}
                                      style={chk ? { background: palette.accent, borderColor: palette.accent } : {}}
                                    >
                                      {chk && '✓'}
                                    </span>
                                    <span className={styles.volunteerName}>{nome}</span>
                                  </li>
                                )
                              })
                            )}
                            {/* Empty slots */}
                            {Array.from({ length: Math.max(0, limit - pessoas.length) }).map((_, i) => (
                              <li key={`empty-${i}`} className={styles.emptySlot}>
                                ⬜ Vaga em aberto
                              </li>
                            ))}
                          </ul>
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>

            {/* Volunteer summary */}
            <div className={styles.summary}>
              <div className={styles.summaryTitle} style={{ color: palette.bg }}>
                👥 Voluntários escalados nesta semana
              </div>
              <div className={styles.summaryGrid}>
                {getWeekVolunteers(week).map(nome => {
                  // Find in which sessions this person appears
                  const sessions = week.tabs
                    .filter(tab => {
                      const slots = getSlots(tab.key)
                      return AREAS.some(a => (slots[a.id] || []).includes(nome))
                    })
                    .map(t => t.label)

                  return (
                    <div key={nome} className={styles.summaryItem}>
                      <span className={styles.summaryName}>👤 {nome}</span>
                      <span className={styles.summaryBadges}>
                        {sessions.map((s, i) => (
                          <span
                            key={i}
                            className={styles.summaryBadge}
                            style={{ background: palette.accent + '22', color: palette.bg, border: `1px solid ${palette.accent}55` }}
                          >
                            {s}
                          </span>
                        ))}
                      </span>
                    </div>
                  )
                })}
                {getWeekVolunteers(week).length === 0 && (
                  <p className={styles.summaryEmpty}>Nenhum voluntário escalado nesta semana.</p>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}
