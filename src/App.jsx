import { useState } from 'react'

import { getTabStatus } from './utils/schedule'
import { exportarEscala, readExportedHtml } from './utils/export'

import { useSchedule }    from './hooks/useSchedule'
import { useToast }       from './hooks/useToast'
import { useVoluntarios } from './hooks/useVoluntarios'
import { useAreaLimits }  from './hooks/useAreaLimits'
import { usePalette }     from './hooks/usePalette'
import { useLembretes }  from './hooks/useLembretes'

import Header          from './components/Header'
import VoluntarioPanel from './components/VoluntarioPanel'
import ScheduleGrid    from './components/ScheduleGrid'
import EventoModal     from './components/EventoModal'
import WeekView        from './components/WeekView'
import ExportModal     from './components/ExportModal'
import Toast           from './components/Toast'

export default function App() {
  const today = new Date()

  // Navigation
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [viewYear,  setViewYear]  = useState(today.getFullYear())

  // UI
  const [dragging,      setDragging]      = useState(null)
  const [showAddEvento, setShowAddEvento] = useState(false)
  const [showWeekView,    setShowWeekView]    = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)

  // Hooks
  const { toast, showToast } = useToast()

  const {
    palette, defaultPalette, isCustom: isCustomPalette,
    setCustomBg, setCustomAccent, resetToDefault: resetPalette,
  } = usePalette(viewYear, viewMonth)

  const {
    schedule, tabs, activeTab, setActiveTab,
    getSlots, dropVoluntario, removeVoluntario,
    addEvento, removeEvento, restoreFromBackup,
  } = useSchedule(viewYear, viewMonth)

  const {
    voluntarios, setVoluntarios, available, esgotados,
    search, setSearch, loadFromFile,
  } = useVoluntarios(schedule)

  const { getLimit, incrementLimit, decrementLimit, resetLimit, isModified } = useAreaLimits()
  const { lembretes, grupos, addLembrete, removeLembrete, updateLembrete } = useLembretes()

  // Derived
  const currentSlots   = activeTab ? getSlots(activeTab) : {}
  const todayMonth     = today.getMonth()
  const todayYear      = today.getFullYear()
  const isCurrentMonth = viewMonth === todayMonth && viewYear === todayYear

  const tabStatuses = Object.fromEntries(
    tabs.map(t => [t.key, getTabStatus(t.key, schedule)])
  )

  // Handlers
  function navigateMonth(delta) {
    const d = new Date(viewYear, viewMonth + delta, 1)
    setViewMonth(d.getMonth())
    setViewYear(d.getFullYear())
  }

  async function handleFileUpload(file) {
    try {
      const { count } = await loadFromFile(file)
      showToast(`${count} voluntarios carregados com sucesso!`, 'ok')
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  function handleDrop(areaId) {
    if (!dragging || !activeTab) return
    const limit = getLimit(activeTab, areaId)
    const error = dropVoluntario(dragging.nome, activeTab, areaId, limit)
    if (error) showToast(error)
    setDragging(null)
  }

  function handleRemove(areaId, idx) {
    if (activeTab) removeVoluntario(activeTab, areaId, idx)
  }

  function handleAddEvento(label, date) {
    addEvento(label, date)
    setShowAddEvento(false)
  }

  // Export HTML with embedded data
  function handleExport() {
    setShowExportModal(true)
  }

  function doExport(exportTabs) {
    setShowExportModal(false)
    const rawEventos = tabs
      .filter(t => t.type === 'evento')
      .map(t => ({
        id:    t.eventoId,
        label: t.label.replace(/^📅 /, '').replace(/ \d{2}\/\d{2}$/, ''),
        date:  t.date.toISOString().slice(0, 10),
      }))

    exportarEscala({
      tabs: exportTabs,
      schedule,
      palette,
      viewMonth,
      viewYear,
      voluntarios,
      eventos:       rawEventos,
      limits:        JSON.parse(localStorage.getItem('kids-escala:limits') || '{}'),
      customPalette: JSON.parse(localStorage.getItem('kids-escala:palette') || 'null'),
      lembretes: grupos,
    })
  }

  // Import from previously exported .html file
  async function handleImport(file) {
    try {
      const data = await readExportedHtml(file)

      restoreFromBackup(data)

      if (data.voluntarios?.length) {
        setVoluntarios(data.voluntarios)
      }
      if (data.limits) {
        localStorage.setItem('kids-escala:limits', JSON.stringify(data.limits))
      }
      if (data.customPalette !== undefined) {
        localStorage.setItem('kids-escala:palette', JSON.stringify(data.customPalette))
      }
      if (typeof data.viewMonth === 'number') setViewMonth(data.viewMonth)
      if (typeof data.viewYear  === 'number') setViewYear(data.viewYear)

      showToast('Escala restaurada! Recarregando...', 'ok')
      setTimeout(() => window.location.reload(), 1200)
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  return (
    <div style={{ minHeight: '100vh' }}>

      <Toast toast={toast} />

      <Header
        palette={palette}
        defaultPalette={defaultPalette}
        isCustomPalette={isCustomPalette}
        viewMonth={viewMonth}
        viewYear={viewYear}
        tabs={tabs}
        activeTab={activeTab}
        tabStatuses={tabStatuses}
        isCurrentMonth={isCurrentMonth}
        onPrevMonth={() => navigateMonth(-1)}
        onNextMonth={() => navigateMonth(+1)}
        onGoToToday={() => { setViewMonth(todayMonth); setViewYear(todayYear) }}
        onTabChange={setActiveTab}
        onRemoveEvento={removeEvento}
        onAddEvento={() => setShowAddEvento(true)}
        onWeekView={() => setShowWeekView(true)}
        onExport={handleExport}
        onChangePaletteBg={setCustomBg}
        onChangePaletteAccent={setCustomAccent}
        onResetPalette={resetPalette}
      />

      <main style={{
        maxWidth: 1500,
        margin: '0 auto',
        padding: '20px 24px',
        display: 'flex',
        gap: 18,
      }}>
        <VoluntarioPanel
          palette={palette}
          voluntarios={voluntarios}
          available={available}
          esgotados={esgotados}
          search={search}
          schedule={schedule}
          onSearch={setSearch}
          onFileUpload={handleFileUpload}
          onDragStart={nome => setDragging({ nome })}
          onDragEnd={() => setDragging(null)}
          dragging={dragging}
          onImport={handleImport}
          lembretes={lembretes}
          grupos={grupos}
          onAddLembrete={addLembrete}
          onRemoveLembrete={removeLembrete}
          onUpdateLembrete={updateLembrete}
        />

        <ScheduleGrid
          activeTab={activeTab}
          currentSlots={currentSlots}
          palette={palette}
          schedule={schedule}
          dragging={dragging}
          onDrop={handleDrop}
          onRemove={handleRemove}
          getLimit={getLimit}
          isModified={isModified}
          onIncrementLimit={incrementLimit}
          onDecrementLimit={decrementLimit}
          onResetLimit={resetLimit}
        />
      </main>

      {showAddEvento && (
        <EventoModal
          palette={palette}
          viewMonth={viewMonth}
          viewYear={viewYear}
          onConfirm={handleAddEvento}
          onCancel={() => setShowAddEvento(false)}
        />
      )}

      {showExportModal && (
        <ExportModal
          palette={palette}
          tabs={tabs}
          viewMonth={viewMonth}
          viewYear={viewYear}
          onConfirm={doExport}
          onCancel={() => setShowExportModal(false)}
        />
      )}

      {showWeekView && (
        <WeekView
          tabs={tabs}
          schedule={schedule}
          palette={palette}
          getLimit={getLimit}
          onClose={() => setShowWeekView(false)}
          onGoToTab={key => { setActiveTab(key); setShowWeekView(false) }}
        />
      )}

    </div>
  )
}
