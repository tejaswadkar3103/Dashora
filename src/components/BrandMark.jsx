export default function BrandMark({ light = false, compact = false }) {
  return (
    <span className={`brand-mark${light ? ' brand-mark--light' : ''}${compact ? ' brand-mark--compact' : ''}`}>
      <svg viewBox="0 0 42 42" role="img" aria-label="Dashora">
        <path d="M22.4 3 8.2 23.1h9.1L14.9 39l18.9-23h-9.5L29 3z" fill="currentColor" />
      </svg>
      {!compact && <span>DASHORA</span>}
    </span>
  )
}
