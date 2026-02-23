import { countVoluntarioNoMes } from '../utils/schedule'
import styles from '../styles/ScheduleGrid.module.css'

/**
 * A single area card (e.g. Teens, Maternal) with drag-and-drop slots
 * and dynamic limit controls (+/−).
 */
export default function AreaCard({
  area,
  slots,
  palette,
  schedule,
  isDragging,
  activeTab,
  limit,           // effective limit (may differ from area.max)
  isModified,      // true when limit != default
  onDrop,
  onRemove,
  onIncrementLimit,
  onDecrementLimit,
  onResetLimit,
}) {
  const pessoas  = slots[area.id] || []
  const isFull   = pessoas.length >= limit
  const isTarget = isDragging && !isFull
  const canDecrement = limit > Math.max(1, pessoas.length)

  return (
    <div
      className={`
        ${styles.areaCard}
        ${isFull   ? styles.full : ''}
        ${isTarget ? styles.dropTarget : ''}
      `}
      style={isTarget ? { boxShadow: `0 0 0 3px ${palette.accent}44` } : {}}
      onDragOver={e => e.preventDefault()}
      onDrop={onDrop}
    >
      {/* Card header */}
      <div
        className={styles.areaHeader}
        style={{ background: isFull ? '#16a34a' : palette.bg }}
      >
        <span className={styles.areaTitle}>
          {area.emoji} {area.label}
        </span>

        {/* Limit controls */}
        <div className={styles.limitControls}>
          <button
            className={styles.limitBtn}
            onClick={onDecrementLimit}
            disabled={!canDecrement}
            title="Diminuir limite"
          >
            −
          </button>

          <span className={styles.areaCount}>
            {pessoas.length}/{limit}
            {isModified && (
              <span className={styles.defaultBadge} title={`Padrão: ${area.max}`}>
                *
              </span>
            )}
          </span>

          <button
            className={styles.limitBtn}
            onClick={onIncrementLimit}
            title="Aumentar limite"
          >
            +
          </button>
        </div>
      </div>

      {/* Reset hint when modified */}
      {isModified && (
        <div className={styles.resetRow}>
          <span className={styles.resetHint}>Padrão: {area.max} vagas</span>
          <button className={styles.resetBtn} onClick={onResetLimit}>
            Restaurar
          </button>
        </div>
      )}

      {/* Slots */}
      <div className={styles.slots}>
        {Array.from({ length: limit }).map((_, idx) => {
          const pessoa = pessoas[idx]
          const cntMes = pessoa ? countVoluntarioNoMes(pessoa, schedule) : 0

          return (
            <div
              key={idx}
              className={`
                ${styles.slot}
                ${pessoa ? styles.filled : ''}
                ${!pessoa && isTarget ? styles.dropHint : ''}
              `}
              style={pessoa
                ? { borderColor: palette.accent, background: palette.accent + '0f' }
                : {}
              }
            >
              {pessoa ? (
                <>
                  <span className={styles.slotContent}>
                    <span>👤</span>
                    <span className={styles.slotName}>{pessoa}</span>
                    {cntMes >= 2 && (
                      <span className={styles.slotBadge}>2x</span>
                    )}
                  </span>
                  <button
                    className={styles.removeBtn}
                    onClick={() => onRemove(idx)}
                    title="Remover"
                  >
                    ✕
                  </button>
                </>
              ) : (
                <span style={{ fontSize: 11 }}>
                  {isTarget ? '⬇ Solte aqui' : 'Arraste aqui...'}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
