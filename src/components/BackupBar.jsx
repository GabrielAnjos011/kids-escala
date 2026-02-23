import { useRef } from 'react'
import styles from '../styles/BackupBar.module.css'

/**
 * Compact bar at the bottom of the sidebar.
 * Import accepts the .html file previously exported by the system.
 * No separate JSON backup — the HTML export IS the backup.
 */
export default function BackupBar({ palette, onImport }) {
  const fileRef = useRef()

  async function handleChange(e) {
    const file = e.target.files[0]
    if (file) await onImport(file)
    e.target.value = ''
  }

  return (
    <div className={styles.bar}>
      <div className={styles.info}>
        <span className={styles.label}>Restaurar escala</span>
        <span className={styles.hint}>Importe um arquivo .html exportado anteriormente</span>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".html,.htm"
        onChange={handleChange}
        style={{ display: 'none' }}
      />

      <button
        className={styles.btn}
        onClick={() => fileRef.current.click()}
        title="Importar arquivo .html exportado pelo sistema"
        style={{ borderColor: palette.accent, color: palette.bg }}
      >
        📥 Importar .html
      </button>
    </div>
  )
}
