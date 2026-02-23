import { useRef } from 'react'
import { countVoluntarioNoMes } from '../utils/schedule'
import BackupBar from './BackupBar'
import LembretesPanel from './LembretesPanel'
import styles from '../styles/VoluntarioPanel.module.css'

/**
 * Left sidebar panel showing the volunteer list with search,
 * file upload, and the esgotados (maxed-out) section.
 */
export default function VoluntarioPanel({
  palette,
  voluntarios,
  available,
  esgotados,
  search,
  schedule,
  onSearch,
  onFileUpload,
  onDragStart,
  onDragEnd,
  dragging,
  onImport,
  lembretes,
  grupos,
  onAddLembrete,
  onRemoveLembrete,
  onUpdateLembrete,
}) {
  const fileRef = useRef()

  async function handleChange(e) {
    const file = e.target.files[0]
    if (file) await onFileUpload(file)
    e.target.value = ''
  }

  return (
    <aside className={styles.panel}>
      <div className={styles.card}>

        {/* Header */}
        <div className={styles.cardHeader} style={{ background: palette.bg }}>
          <span>👥 Voluntários</span>
          {voluntarios.length > 0 && (
            <span className={styles.count}>{available.length} disponíveis</span>
          )}
        </div>

        {/* Upload button */}
        <div className={styles.uploadSection}>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleChange}
            style={{ display: 'none' }}
          />
          <button
            className={styles.uploadBtn}
            onClick={() => fileRef.current.click()}
            style={{
              borderColor: palette.accent,
              color: palette.bg,
              background: palette.accent + '11',
            }}
          >
            📂{' '}
            {voluntarios.length > 0
              ? `Trocar planilha (${voluntarios.length})`
              : 'Carregar planilha (.xlsx)'}
          </button>
          {voluntarios.length === 0 && (
            <p className={styles.uploadHint}>
              Carregue o arquivo Excel<br />com a aba <strong>Chamada</strong>
            </p>
          )}
        </div>

        {/* Search */}
        {voluntarios.length > 0 && (
          <div className={styles.searchSection}>
            <input
              className={styles.searchInput}
              value={search}
              onChange={e => onSearch(e.target.value)}
              placeholder="🔍 Buscar voluntário..."
            />
          </div>
        )}

        {/* Volunteer list */}
        {voluntarios.length > 0 && (
          <div className={styles.list}>
            {available.length === 0 && esgotados.length === 0 && (
              <p className={styles.emptyMessage}>Nenhum voluntário encontrado</p>
            )}

            {available.map((nome, i) => {
              const cnt       = countVoluntarioNoMes(nome, schedule)
              const isDragging = dragging?.nome === nome

              return (
                <div
                  key={i}
                  className={`${styles.item} ${isDragging ? styles.dragging : ''}`}
                  draggable
                  onDragStart={() => onDragStart(nome)}
                  onDragEnd={onDragEnd}
                  style={isDragging
                    ? { '--dragging-bg': palette.accent + '22', '--dragging-color': palette.accent }
                    : {}
                  }
                >
                  <span className={styles.handle}>⠿</span>
                  <span className={styles.name}>{nome}</span>
                  {cnt > 0 && (
                    <span
                      className={styles.countBadge}
                      style={{ background: palette.accent }}
                    >
                      {cnt}x
                    </span>
                  )}
                </div>
              )
            })}

            {/* Esgotados */}
            {esgotados.length > 0 && (
              <div className={styles.esgotadosSection}>
                <p className={styles.esgotadosLabel}>Esgotado — 2x no mês</p>
                {esgotados.map((nome, i) => (
                  <div key={i} className={styles.esgotadoItem}>
                    <span className={styles.handle}>⠿</span>
                    <span className={styles.name}>{nome}</span>
                    <span className={styles.esgotadoBadge}>2x</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      <LembretesPanel
        palette={palette}
        lembretes={lembretes}
        grupos={grupos}
        onAdd={onAddLembrete}
        onRemove={onRemoveLembrete}
        onUpdate={onUpdateLembrete}
      />

      <BackupBar
        palette={palette}
        onImport={onImport}
      />
    </aside>
  )
}
