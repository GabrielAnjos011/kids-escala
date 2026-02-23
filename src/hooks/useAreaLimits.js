import { AREAS } from '../constants'
import { useLocalStorage } from './useLocalStorage'

/**
 * Manages per-tab, per-area custom limits, persisted in localStorage.
 * Falls back to the default max from AREAS constants when no override exists.
 *
 * Limits stored as: { [tabKey]: { [areaId]: number } }
 */
export function useAreaLimits() {
  const [limits, setLimits] = useLocalStorage('kids-escala:limits', {})

  function getLimit(tabKey, areaId) {
    return limits[tabKey]?.[areaId] ?? AREAS.find(a => a.id === areaId)?.max ?? 0
  }

  function incrementLimit(tabKey, areaId) {
    const current = getLimit(tabKey, areaId)
    setLimits(prev => ({
      ...prev,
      [tabKey]: { ...(prev[tabKey] || {}), [areaId]: current + 1 },
    }))
  }

  /**
   * Decrements the limit. Cannot go below occupied slots count or below 1.
   * Returns false if the decrement is not possible.
   */
  function decrementLimit(tabKey, areaId, currentCount) {
    const current = getLimit(tabKey, areaId)
    const minimum = Math.max(1, currentCount)
    if (current <= minimum) return false

    setLimits(prev => ({
      ...prev,
      [tabKey]: { ...(prev[tabKey] || {}), [areaId]: current - 1 },
    }))
    return true
  }

  function resetLimit(tabKey, areaId) {
    setLimits(prev => {
      const tabLimits = { ...(prev[tabKey] || {}) }
      delete tabLimits[areaId]
      return { ...prev, [tabKey]: tabLimits }
    })
  }

  function isModified(tabKey, areaId) {
    const defaultMax = AREAS.find(a => a.id === areaId)?.max ?? 0
    return getLimit(tabKey, areaId) !== defaultMax
  }

  return { getLimit, incrementLimit, decrementLimit, resetLimit, isModified }
}
