import { useState, useEffect } from 'react'
import { buildTabs, initSlots, validateDrop, getBestTab } from '../utils/schedule'
import { useLocalStorage } from './useLocalStorage'

/**
 * Manages all schedule state: tabs, sessions, drag-and-drop, events.
 * State is persisted to localStorage so F5 does not lose data.
 */
export function useSchedule(viewYear, viewMonth) {
  const [schedule,  setSchedule]  = useLocalStorage('kids-escala:schedule', {})
  const [eventos,   setEventos]   = useLocalStorage('kids-escala:eventos', [])
  const [activeTab, setActiveTab] = useState(null)

  const tabs = buildTabs(viewYear, viewMonth, eventos)

  // When month changes, activate the smartest tab (today/upcoming/last)
  useEffect(() => {
    setActiveTab(getBestTab(tabs))
  }, [viewMonth, viewYear])

  // If active tab no longer exists (e.g. event removed), fallback to first
  useEffect(() => {
    if (activeTab && !tabs.find(t => t.key === activeTab) && tabs.length > 0) {
      setActiveTab(tabs[0].key)
    }
  })

  function getSlots(tabKey) {
    return schedule[tabKey] || initSlots()
  }

  function setSlots(tabKey, slots) {
    setSchedule(prev => ({ ...prev, [tabKey]: slots }))
  }

  /**
   * Validates and performs a drop of a volunteer into an area slot.
   * Returns an error message if invalid, null if successful.
   */
  function dropVoluntario(nome, tabKey, areaId, areaLimit) {
    const error = validateDrop({ nome, tabKey, areaId, schedule, areaLimit })
    if (error) return error

    const slots    = getSlots(tabKey)
    const existing = slots[areaId] || []
    setSlots(tabKey, { ...slots, [areaId]: [...existing, nome] })
    return null
  }

  /**
   * Removes a volunteer from a specific area slot by index.
   */
  function removeVoluntario(tabKey, areaId, index) {
    const slots = getSlots(tabKey)
    setSlots(tabKey, {
      ...slots,
      [areaId]: (slots[areaId] || []).filter((_, i) => i !== index),
    })
  }

  /**
   * Adds a custom event and sets it as the active tab.
   */
  function addEvento(label, date) {
    const id  = Date.now().toString()
    setEventos(prev => [...prev, { id, label, date }])
    setTimeout(() => setActiveTab(`ev-${id}`), 60)
  }

  /**
   * Removes a custom event and clears its schedule data.
   */
  function removeEvento(id) {
    setEventos(prev => prev.filter(e => e.id !== id))
    setSchedule(prev => {
      const next = { ...prev }
      delete next[`ev-${id}`]
      return next
    })
  }

  /**
   * Restores schedule and events from a backup payload.
   */
  function restoreFromBackup(payload) {
    setSchedule(payload.schedule || {})
    setEventos(payload.eventos || [])
  }

  return {
    schedule,
    tabs,
    activeTab,
    setActiveTab,
    getSlots,
    dropVoluntario,
    removeVoluntario,
    addEvento,
    removeEvento,
    restoreFromBackup,
  }
}
