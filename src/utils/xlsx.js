import * as XLSX from 'xlsx'

/**
 * Reads an Excel file and extracts volunteer names from the "Chamada" sheet.
 * Names are expected in column A, starting from row 2.
 *
 * @param {File} file - The uploaded .xlsx file
 * @returns {Promise<string[]>} - Sorted, deduplicated list of names
 */
export function readVoluntariosFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = evt => {
      try {
        const wb        = XLSX.read(evt.target.result, { type: 'binary' })
        const sheetName = wb.SheetNames.find(n => n.toLowerCase().includes('chamada')) || wb.SheetNames[0]
        const ws        = wb.Sheets[sheetName]
        const rows      = XLSX.utils.sheet_to_json(ws, { header: 1 })

        const names = []
        for (let i = 1; i < rows.length; i++) {
          const val = rows[i][0]
          if (val && typeof val === 'string' && val.trim().length > 2) {
            names.push(val.trim())
          }
        }

        if (names.length === 0) {
          reject(new Error("Nenhum nome encontrado na aba 'Chamada'"))
          return
        }

        const sorted = [...new Set(names)].sort((a, b) => a.localeCompare(b, 'pt-BR'))
        resolve(sorted)
      } catch (err) {
        reject(new Error('Erro ao ler planilha: ' + err.message))
      }
    }

    reader.onerror = () => reject(new Error('Falha ao ler o arquivo'))
    reader.readAsBinaryString(file)
  })
}
