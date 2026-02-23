/**
 * Generic button with optional "filled" variant.
 * Uses inline styles driven by a color prop to support dynamic palette colors.
 */
export default function Button({ children, color, filled = false, onClick, style = {} }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '7px 15px',
        border: `1.5px solid ${color}`,
        background: filled ? color : 'transparent',
        color: filled ? '#fff' : color,
        borderRadius: 8,
        cursor: 'pointer',
        fontWeight: 800,
        fontSize: 12.5,
        transition: 'all 0.15s',
        ...style,
      }}
    >
      {children}
    </button>
  )
}
