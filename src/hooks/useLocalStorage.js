import { useState, useEffect } from 'react'

/**
 * A useState drop-in replacement that persists the value in localStorage.
 * Automatically serializes/deserializes JSON.
 *
 * @param {string} key           - localStorage key
 * @param {*}      defaultValue  - initial value if nothing is stored
 * @returns {[value, setter]}
 */
export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : defaultValue
    } catch {
      return defaultValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // quota exceeded or private browsing – silently fail
    }
  }, [key, value])

  return [value, setValue]
}
