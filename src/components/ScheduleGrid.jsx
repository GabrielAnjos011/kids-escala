import { AREAS } from '../constants'
import AreaCard from './AreaCard'
import styles from '../styles/ScheduleGrid.module.css'

/**
 * Main content area: progress bar + area cards grid.
 * Receives dynamic area limits from useAreaLimits.
 */
export default function ScheduleGrid({
  activeTab,
  currentSlots,
  palette,
  schedule,
  dragging,
  onDrop,
  onRemove,
  getLimit,
  isModified,
  onIncrementLimit,
  onDecrementLimit,
  onResetLimit,
}) {
  if (!activeTab) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>📅</div>
          <p className={styles.emptyText}>Selecione uma data nas abas acima</p>
        </div>
      </div>
    )
  }

  // Calculate totals using dynamic limits
  let filled     = 0
  let totalVagas = 0
  AREAS.forEach(a => {
    filled     += (currentSlots[a.id] || []).length
    totalVagas += getLimit(activeTab, a.id)
  })
  const pct = totalVagas > 0 ? Math.round((filled / totalVagas) * 100) : 0

  const isComplete     = filled === totalVagas && totalVagas > 0
  const progressColor  = isComplete ? '#22c55e' : filled === 0 ? '#e5e7eb' : '#f59e0b'
  const progressClass  = isComplete ? 'complete' : filled === 0 ? 'empty' : 'partial'
  const progressText   = isComplete
    ? '✅ Completo!'
    : filled === 0
    ? 'Vazia'
    : `${filled} / ${totalVagas} vagas preenchidas`

  return (
    <div className={styles.container}>
      {/* Progress bar */}
      <div className={styles.progressCard}>
        <div className={styles.progressRow}>
          <span>Progresso da escala</span>
          <span className={`${styles.progressLabel} ${styles[progressClass]}`}>
            {progressText}
          </span>
        </div>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${pct}%`, background: progressColor }}
          />
        </div>
      </div>

      {/* Area cards grid */}
      <div className={styles.grid}>
        {AREAS.map(area => (
          <AreaCard
            key={area.id}
            area={area}
            slots={currentSlots}
            palette={palette}
            schedule={schedule}
            isDragging={!!dragging}
            activeTab={activeTab}
            limit={getLimit(activeTab, area.id)}
            isModified={isModified(activeTab, area.id)}
            onDrop={() => onDrop(area.id)}
            onRemove={idx => onRemove(area.id, idx)}
            onIncrementLimit={() => onIncrementLimit(activeTab, area.id)}
            onDecrementLimit={() => onDecrementLimit(activeTab, area.id, (currentSlots[area.id] || []).length)}
            onResetLimit={() => onResetLimit(activeTab, area.id)}
          />
        ))}
      </div>
    </div>
  )
}
