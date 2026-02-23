import { useState } from 'react'
import { MESES } from '../constants'
import styles from '../styles/Modal.module.css'

/**
 * Modal dialog for creating a new custom event.
 * Validates that the chosen date belongs to the currently viewed month/year.
 */
export default function EventoModal({ palette, viewMonth, viewYear, onConfirm, onCancel }) {
  const [label, setLabel] = useState('')
  const [date,  setDate]  = useState('')
  const [error, setError] = useState('')

  // Compute min/max date strings for the input (restrict to current viewed month)
  const lastDay  = new Date(viewYear, viewMonth + 1, 0).getDate()
  const minDate  = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`
  const maxDate  = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

  function handleDateChange(value) {
    setDate(value)
    setError('')

    if (!value) return

    const chosen     = new Date(value + 'T12:00:00')
    const chosenMonth = chosen.getMonth()
    const chosenYear  = chosen.getFullYear()

    if (chosenYear !== viewYear || chosenMonth !== viewMonth) {
      setError(
        `⚠️ A data escolhida é de ${MESES[chosenMonth]}/${chosenYear}. ` +
        `Você está visualizando ${MESES[viewMonth]}/${viewYear}. ` +
        `O evento precisa ser criado no mês que está sendo editado.`
      )
    }
  }

  function handleSubmit() {
    if (!label.trim() || !date || error) return
    onConfirm(label.trim(), date)
  }

  const isValid = label.trim() && date && !error

  return (
    <div className={styles.overlay}>
      <div className={styles.dialog}>
        <h2 className={styles.title} style={{ color: palette.bg }}>
          📅 Adicionar Evento
        </h2>

        <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 16, lineHeight: 1.5 }}>
          O evento será criado dentro de{' '}
          <strong style={{ color: palette.bg }}>{MESES[viewMonth]} {viewYear}</strong>.
        </p>

        <div className={styles.field}>
          <label className={styles.label}>Nome do Evento</label>
          <input
            className={styles.input}
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Ex: Culto Especial Kids"
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            autoFocus
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Data</label>
          <input
            type="date"
            className={styles.input}
            value={date}
            min={minDate}
            max={maxDate}
            onChange={e => handleDateChange(e.target.value)}
            style={error ? { borderColor: '#ef4444' } : {}}
          />
          {error && (
            <p style={{
              marginTop: 6, fontSize: 12, color: '#dc2626',
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 6, padding: '6px 10px', lineHeight: 1.5,
            }}>
              {error}
            </p>
          )}
        </div>

        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel}>
            Cancelar
          </button>
          <button
            className={styles.confirmBtn}
            onClick={handleSubmit}
            style={{ background: isValid ? palette.bg : '#d1d5db', cursor: isValid ? 'pointer' : 'not-allowed' }}
            disabled={!isValid}
          >
            Adicionar
          </button>
        </div>
      </div>
    </div>
  )
}
