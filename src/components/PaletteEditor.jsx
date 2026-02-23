import { useState } from 'react'
import styles from '../styles/PaletteEditor.module.css'

/**
 * Floating panel with RGB color pickers for bg and accent colors.
 * Triggered by a small swatch button in the header.
 */
export default function PaletteEditor({
  palette,
  defaultPalette,
  isCustom,
  onChangeBg,
  onChangeAccent,
  onReset,
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className={styles.wrapper}>
      {/* Trigger button — shows current palette as swatches */}
      <button
        className={styles.trigger}
        onClick={() => setOpen(o => !o)}
        title="Personalizar cores"
      >
        <span
          className={styles.swatch}
          style={{ background: palette.bg }}
        />
        <span
          className={styles.swatch}
          style={{ background: palette.accent }}
        />
        <span className={styles.triggerIcon}>🎨</span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <>
          {/* Backdrop to close on outside click */}
          <div className={styles.backdrop} onClick={() => setOpen(false)} />

          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <span className={styles.panelTitle}>🎨 Personalizar Paleta</span>
              <button className={styles.closeBtn} onClick={() => setOpen(false)}>✕</button>
            </div>

            <div className={styles.row}>
              <label className={styles.colorLabel}>
                <span>Fundo</span>
                <div className={styles.colorInputWrap}>
                  <input
                    type="color"
                    className={styles.colorInput}
                    value={palette.bg}
                    onChange={e => onChangeBg(e.target.value)}
                  />
                  <span
                    className={styles.colorPreview}
                    style={{ background: palette.bg }}
                  />
                  <code className={styles.hexCode}>{palette.bg}</code>
                </div>
              </label>
            </div>

            <div className={styles.row}>
              <label className={styles.colorLabel}>
                <span>Destaque</span>
                <div className={styles.colorInputWrap}>
                  <input
                    type="color"
                    className={styles.colorInput}
                    value={palette.accent}
                    onChange={e => onChangeAccent(e.target.value)}
                  />
                  <span
                    className={styles.colorPreview}
                    style={{ background: palette.accent }}
                  />
                  <code className={styles.hexCode}>{palette.accent}</code>
                </div>
              </label>
            </div>

            {/* Live preview */}
            <div className={styles.preview} style={{ background: palette.bg }}>
              <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>
                ✦ Kids Lírio
              </span>
              <span
                className={styles.previewBadge}
                style={{ background: palette.accent }}
              >
                Preview
              </span>
            </div>

            {/* Preset swatches from defaults */}
            <div className={styles.presetSection}>
              <span className={styles.presetLabel}>Padrão do mês</span>
              <div className={styles.presetRow}>
                <button
                  className={styles.presetSwatch}
                  style={{ background: defaultPalette.bg }}
                  onClick={() => onChangeBg(defaultPalette.bg)}
                  title={defaultPalette.bg}
                />
                <button
                  className={styles.presetSwatch}
                  style={{ background: defaultPalette.accent }}
                  onClick={() => onChangeAccent(defaultPalette.accent)}
                  title={defaultPalette.accent}
                />
                <span style={{ fontSize: 11, color: '#9ca3af', alignSelf: 'center' }}>
                  {defaultPalette.bg} · {defaultPalette.accent}
                </span>
              </div>
            </div>

            {isCustom && (
              <button className={styles.resetBtn} onClick={() => { onReset(); setOpen(false) }}>
                ↺ Restaurar paleta automática do mês
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
