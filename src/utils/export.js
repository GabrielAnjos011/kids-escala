import { AREAS, MESES } from '../constants'
import { initSlots } from './schedule'

/**
 * Generates and downloads an HTML export.
 * Embeds a JSON data block for reimport, and renders a visual table.
 */
export function exportarEscala({
  tabs,
  schedule,
  palette,
  viewMonth,
  viewYear,
  voluntarios   = [],
  eventos       = [],
  limits        = {},
  customPalette = null,
  lembretes     = [],
}) {
  const getSlots = key => schedule[key] || initSlots()

  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    viewMonth,
    viewYear,
    schedule,
    eventos,
    voluntarios,
    limits,
    customPalette,
    lembretes,
  }
  const embeddedJson = JSON.stringify(payload)

  let html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Escala Kids — ${MESES[viewMonth]} ${viewYear}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; padding: 32px; background: #f8fafc; color: #1f2937; }
    header { margin-bottom: 28px; }
    header h1 { font-size: 26px; color: ${palette.bg}; margin-bottom: 4px; }
    header p  { font-size: 13px; color: #6b7280; }
    .session { margin-bottom: 28px; }
    .session-title {
      display: flex; align-items: center; gap: 10px;
      font-size: 16px; font-weight: 800; color: ${palette.bg};
      border-left: 4px solid ${palette.accent};
      padding-left: 12px; margin-bottom: 10px;
    }
    .status-badge { font-size: 11px; font-weight: 700; padding: 2px 10px; border-radius: 20px; display: inline-block; }
    .status-completo { background: #dcfce7; color: #16a34a; }
    .status-parcial  { background: #fef3c7; color: #d97706; }
    .status-vazio    { background: #f3f4f6; color: #9ca3af; }
    table { border-collapse: collapse; width: 100%; background: #fff; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 6px rgba(0,0,0,.08); }
    th { background: ${palette.bg}; color: #fff; padding: 10px 14px; font-size: 13px; text-align: left; }
    td { border: 1px solid #e5e7eb; padding: 10px 14px; vertical-align: top; font-size: 13px; }
    .badge { display: inline-block; margin: 2px; background: ${palette.accent}22; color: ${palette.bg}; border: 1px solid ${palette.accent}55; border-radius: 20px; padding: 3px 12px; font-size: 12px; font-weight: 600; }
    .empty-cell { color: #9ca3af; font-size: 12px; }
    .lembretes { margin-top: 40px; border-top: 2px solid ${palette.bg}33; padding-top: 20px; }
    .lembretes-title { font-size: 15px; font-weight: 800; color: ${palette.bg}; margin-bottom: 14px; letter-spacing: 0.3px; }
    .lembretes-grid { display: grid; gap: 12px; }
    .lembrete-card {
      background: #fff; border-radius: 10px;
      border: 1.5px solid ${palette.accent}55;
      border-left: 4px solid ${palette.accent};
      padding: 12px 14px;
      box-shadow: 0 1px 4px rgba(0,0,0,.06);
    }
    .lembrete-titulo    { font-size: 13px; font-weight: 700; color: ${palette.bg}; margin-bottom: 6px; }
    .lembrete-data      { font-size: 11.5px; color: #6b7280; font-weight: 500; margin-top: 3px; }
    .lembrete-sem-data  { font-style: italic; color: #9ca3af; }
    .import-hint { margin-top: 32px; padding: 14px 18px; background: ${palette.bg}0d; border: 1.5px dashed ${palette.accent}88; border-radius: 10px; font-size: 12px; color: #6b7280; line-height: 1.6; }
    .import-hint strong { color: ${palette.bg}; }
    @media print { body { padding: 0; background: white; } .import-hint { display: none; } }
  </style>
</head>
<body>
  <header>
    <h1>🎨 Escala Kids — ${MESES[viewMonth]} ${viewYear}</h1>
  </header>\n`

  tabs.forEach(tab => {
    const slots = getSlots(tab.key)
    let filled  = 0
    AREAS.forEach(a => { filled += (slots[a.id] || []).length })
    const total       = AREAS.reduce((s, a) => s + (limits[tab.key]?.[a.id] ?? a.max), 0)
    const statusClass = filled === total ? 'completo' : filled === 0 ? 'vazio' : 'parcial'
    const statusLabel = filled === total ? '✅ Completo' : filled === 0 ? '⬜ Vazio' : `⚠️ ${filled}/${total}`

    html += `
  <div class="session">
    <div class="session-title">
      ${tab.label}
      <span class="status-badge status-${statusClass}">${statusLabel}</span>
    </div>
    <table>
      <thead><tr>${AREAS.map(a => {
        const lim = limits[tab.key]?.[a.id] ?? a.max
        return `<th>${a.emoji} ${a.label} (${(slots[a.id] || []).length}/${lim})</th>`
      }).join('')}</tr></thead>
      <tbody><tr>${AREAS.map(a => {
        const pessoas = slots[a.id] || []
        return `<td>${pessoas.length ? pessoas.map(n => `<span class="badge">${n}</span>`).join('<br>') : '<span class="empty-cell">—</span>'}</td>`
      }).join('')}</tr></tbody>
    </table>
  </div>`
  })

  // Lembretes footer — lembretes is now an array of grupos: { titulo, datas: [{id, data}] }
  if (lembretes.length > 0) {
    const fmtDate = iso => {
      if (!iso) return ''
      const [y, m, d] = iso.split('-')
      return `${d}/${m}/${y}`
    }
    const COLS = Math.min(lembretes.length, 3)
    html += `
  <div class="lembretes">
    <div class="lembretes-title">📌 Lembretes Importantes</div>
    <div class="lembretes-grid" style="grid-template-columns: repeat(${COLS}, 1fr);">
      ${lembretes.map(g => `
      <div class="lembrete-card">
        <div class="lembrete-titulo">${g.titulo}</div>
        ${g.datas.map(e => e.data
          ? `<div class="lembrete-data">📅 ${fmtDate(e.data)}</div>`
          : `<div class="lembrete-data lembrete-sem-data">Sem data definida</div>`
        ).join('')}
      </div>`).join('')}
    </div>
  </div>`
  }

  html += `
  <!-- KIDS_ESCALA_DATA:BEGIN -->
  <script id="kids-escala-data" type="application/json">
${embeddedJson}
  </script>
  <!-- KIDS_ESCALA_DATA:END -->
</body>
</html>`

  _download(html, `escala-kids-${viewMonth + 1}-${viewYear}.html`)
}

function _download(content, filename) {
  const blob = new Blob([content], { type: 'text/html' })
  const url  = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href     = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * Reads an exported HTML file and extracts embedded schedule data.
 *
 * Strategy 1: JSON embedded via <script id="kids-escala-data"> (v2+ exports)
 * Strategy 2: Parse the HTML tables to reconstruct the schedule (legacy exports)
 */
export async function readExportedHtml(file) {
  if (!file.name.endsWith('.html') && !file.name.endsWith('.htm')) {
    throw new Error('Arquivo inválido. Selecione um arquivo .html exportado pelo sistema.')
  }

  const text = await file.text()

  // ── Strategy 1: embedded JSON block ──────────────────────────────────────────
  const scriptMatch = text.match(
    /<script[^>]+id=["']kids-escala-data["'][^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/i
  ) || text.match(
    /<script[^>]+type=["']application\/json["'][^>]*id=["']kids-escala-data["'][^>]*>([\s\S]*?)<\/script>/i
  )

  if (scriptMatch) {
    const data = JSON.parse(scriptMatch[1].trim())
    if (!data.version || !data.schedule) {
      throw new Error('Dados incompletos no arquivo. O arquivo pode estar corrompido.')
    }
    return data
  }

  // Also try the marker comment approach
  const markerMatch = text.match(/<!--\s*KIDS_ESCALA_DATA:BEGIN\s*-->([\s\S]*?)<!--\s*KIDS_ESCALA_DATA:END\s*-->/i)
  if (markerMatch) {
    const jsonMatch = markerMatch[1].match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[0])
      if (data.version && data.schedule) return data
    }
  }

  // ── Strategy 2: parse HTML tables (legacy exports without embedded JSON) ─────
  return _parseLegacyHtml(text)
}

/**
 * Parses a legacy HTML export (pre-v2) by reading the visual table structure.
 * Reconstructs schedule, detects month/year from the title, and extracts volunteer names.
 */
function _parseLegacyHtml(html) {
  const parser  = new DOMParser()
  const doc     = parser.parseFromString(html, 'text/html')

  // Extract month/year from <title>
  const title     = doc.querySelector('title')?.textContent ?? ''
  const titleMatch = title.match(/(\w+)\s+(\d{4})/)

  const MESES_PT = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
  let viewMonth = 0, viewYear = new Date().getFullYear()

  if (titleMatch) {
    const mIdx = MESES_PT.indexOf(titleMatch[1].toLowerCase())
    if (mIdx >= 0) viewMonth = mIdx
    viewYear = parseInt(titleMatch[2], 10)
  }

  // Extract sessions
  const schedule    = {}
  const voluntarios = new Set()
  const eventos     = []

  const sessions = doc.querySelectorAll('.session')
  sessions.forEach(session => {
    const titleEl = session.querySelector('.session-title')
    if (!titleEl) return

    // Extract plain text of the title (strip the badge)
    const badge = titleEl.querySelector('.status-badge')
    if (badge) badge.remove()
    const label = titleEl.textContent.trim()

    // Detect tab key from label
    const tabKey = _labelToTabKey(label, viewYear, viewMonth, eventos)
    if (!tabKey) return

    const slots = {}
    const headers = session.querySelectorAll('th')
    const cells   = session.querySelectorAll('td')

    AREAS.forEach((area, idx) => {
      const cell = cells[idx]
      if (!cell) { slots[area.id] = []; return }
      const names = Array.from(cell.querySelectorAll('.badge'))
        .map(b => b.textContent.trim())
        .filter(Boolean)
      slots[area.id] = names
      names.forEach(n => voluntarios.add(n))
    })

    schedule[tabKey] = slots
  })

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    viewMonth,
    viewYear,
    schedule,
    eventos,
    voluntarios: [...voluntarios].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    limits: {},
    customPalette: null,
  }
}

/** Maps a session label like "Sexta 06/02" or "Dom 01/02 🌅 Manhã" to a tab key */
function _labelToTabKey(label, year, month, eventos) {
  // Sexta DD/MM
  const sexta = label.match(/Sexta\s+(\d{2}\/\d{2})/)
  if (sexta) return `sex-${sexta[1]}`

  // Dom DD/MM ☀️ Manhã
  const domManha = label.match(/Dom\s+(\d{2}\/\d{2}).*[Mm]anh/)
  if (domManha) return `dom-m-${domManha[1]}`

  // Dom DD/MM 🌙 Noite
  const domNoite = label.match(/Dom\s+(\d{2}\/\d{2}).*[Nn]oite/)
  if (domNoite) return `dom-n-${domNoite[1]}`

  // Custom event: 📅 Label DD/MM
  const evMatch = label.match(/^[\u{1F4C5}📅]?\s*(.+?)\s+(\d{2}\/\d{2})$/u)
  if (evMatch) {
    const [, evLabel, dateStr] = evMatch
    const [day, mon] = dateStr.split('/').map(Number)
    const dateISO = `${year}-${String(mon).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    const id = `imported-${Date.now()}-${Math.random().toString(36).slice(2,6)}`
    eventos.push({ id, label: evLabel.trim(), date: dateISO })
    return `ev-${id}`
  }

  return null
}
