import { useState, useCallback } from 'react'
import { TOAST_DURATION } from '../constants'

/**
 * Provides a simple toast notification system.
 * Types: "ok" | "warn" | "error"
 */
export function useToast() {
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg, type = 'warn') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), TOAST_DURATION)
  }, [])

  return { toast, showToast }
}
