import { useLocalStorage } from './useLocalStorage'
import { getPalette } from '../utils/schedule'

/**
 * Manages the active color palette.
 * Supports both the auto-generated monthly palette and a custom RGB override.
 *
 * Stored in localStorage as { bg: '#rrggbb', accent: '#rrggbb' } | null
 */
export function usePalette(viewYear, viewMonth) {
  const [customPalette, setCustomPalette] = useLocalStorage('kids-escala:palette', null)

  const defaultPalette = getPalette(viewYear, viewMonth)
  const palette        = customPalette ?? defaultPalette

  function setCustomBg(hex) {
    setCustomPalette(prev => ({ ...(prev ?? defaultPalette), bg: hex }))
  }

  function setCustomAccent(hex) {
    setCustomPalette(prev => ({ ...(prev ?? defaultPalette), accent: hex }))
  }

  function resetToDefault() {
    setCustomPalette(null)
  }

  const isCustom = customPalette !== null

  return {
    palette,
    defaultPalette,
    isCustom,
    setCustomBg,
    setCustomAccent,
    resetToDefault,
  }
}
