import { useState } from 'react'
import styles from '../styles/LembretesPanel.module.css'

/**
 * Sidebar panel for managing important reminders.
 * Lembretes with the same title are grouped — adding a duplicate title
 * appends a new date to that group instead of creating a new card.
 */
export default function LembretesPanel({ palette, lembretes, grupos, onAdd, onRemove, onUpdate }) {
  const [titulo,     setTitulo]     = useState('')
  const [data,       setData]       = useState('')
  const [editId,     setEditId]     = useState(null)
  const [editTitulo, setEditTitulo] = useState('')
  const [editData,   setEditData]   = useState('')

  const fmtDate = iso => {
    if (!iso) return null
    const [y, m, d] = iso.split('-')
    return `${d}/${m}/${y}`
  }

  // Check if typed title already exists in another group
  const tituloNorm    = titulo.trim().toLowerCase()
  const isDuplicate   = tituloNorm.length > 0 &&
    grupos.some(g => g.titulo.toLowerCase() === tituloNorm)

  function handleAdd() {
    if (!titulo.trim()) return
    onAdd(titulo.trim(), data)
    setTitulo('')
    setData('')
  }

  function startEdit(l) {
    setEditId(l.id)
    setEditTitulo(l.titulo)
    setEditData(l.data || '')
  }

  function confirmEdit() {
    if (!editTitulo.trim()) return
    onUpdate(editId, editTitulo, editData)
    setEditId(null)
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header} style={{ background: palette.bg }}>
        <span>📌 Lembretes do Rodapé</span>
        <span className={styles.count}>
          {grupos.length} grupo{grupos.length !== 1 ? 's' : ''} · {lembretes.length} data{lembretes.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Add form */}
      <div className={styles.addForm}>
        <div className={styles.inputWrap}>
          <input
            className={`${styles.input} ${isDuplicate ? styles.inputDupe : ''}`}
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            placeholder="Título do lembrete..."
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          {isDuplicate && (
            <span className={styles.dupeHint} style={{ color: palette.accent }}>
              + data ao grupo existente
            </span>
          )}
        </div>
        <input
          type="date"
          className={styles.inputDate}
          value={data}
          onChange={e => setData(e.target.value)}
          title="Data (opcional)"
        />
        <button
          className={styles.addBtn}
          onClick={handleAdd}
          disabled={!titulo.trim()}
          style={{
            background: titulo.trim() ? palette.accent : '#e5e7eb',
            color: titulo.trim() ? '#fff' : '#9ca3af',
          }}
        >
          +
        </button>
      </div>

      {/* Grouped list */}
      {grupos.length === 0 ? (
        <p className={styles.empty}>
          Nenhum lembrete ainda.<br />
          Adicione eventos importantes para aparecer no rodapé do arquivo exportado.
        </p>
      ) : (
        <ul className={styles.list}>
          {grupos.map(grupo => (
            <li key={grupo.titulo} className={styles.grupo}>
              {/* Group title row */}
              <div className={styles.grupoHeader}>
                <span className={styles.pin} style={{ color: palette.accent }}>📌</span>
                <span className={styles.grupoTitulo}>{grupo.titulo}</span>
                <span className={styles.grupoCount} style={{ background: palette.accent + '22', color: palette.bg }}>
                  {grupo.datas.length}
                </span>
              </div>

              {/* Dates within group */}
              {grupo.datas.map(entry => (
                <div key={entry.id} className={styles.dataRow}>
                  {editId === entry.id ? (
                    <div className={styles.editRow}>
                      <input
                        className={styles.input}
                        value={editTitulo}
                        onChange={e => setEditTitulo(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && confirmEdit()}
                        autoFocus
                        style={{ fontSize: 11.5 }}
                      />
                      <input
                        type="date"
                        className={styles.inputDate}
                        value={editData}
                        onChange={e => setEditData(e.target.value)}
                      />
                      <button className={styles.saveBtn} onClick={confirmEdit} style={{ color: palette.bg }}>✓</button>
                      <button className={styles.cancelBtn2} onClick={() => setEditId(null)}>✕</button>
                    </div>
                  ) : (
                    <div className={styles.dataEntry}>
                      <span className={styles.dataBullet} style={{ background: palette.accent }} />
                      <span className={styles.dataText}>
                        {entry.data ? fmtDate(entry.data) : <em className={styles.semData}>Sem data</em>}
                      </span>
                      <div className={styles.entryActions}>
                        <button className={styles.editBtn} onClick={() => startEdit(entry)} title="Editar">✏️</button>
                        <button className={styles.deleteBtn} onClick={() => onRemove(entry.id)} title="Remover">✕</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </li>
          ))}
        </ul>
      )}

      <div className={styles.hint}>
        Títulos iguais agrupam datas em uma só coluna no rodapé exportado.
      </div>
    </div>
  )
}
