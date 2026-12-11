import type { CSSProperties } from 'react'

/**
 * The Kaufman Rossin lockup: the boxed KR monogram beside the two-line
 * wordmark, as it appears on KR Intelligence.
 */
export function KRLogo({ size = 34 }: { size?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <span
        aria-hidden
        style={{
          width: size,
          height: size,
          flex: 'none',
          border: '1.5px solid var(--kr-limestone)',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'var(--serif)',
          fontSize: size * 0.46,
          letterSpacing: '0.01em',
          color: 'var(--kr-limestone)',
          lineHeight: 1,
        }}
      >
        KR
      </span>
      <span
        style={{
          fontFamily: 'var(--serif)',
          fontSize: size * 0.4,
          lineHeight: 1.08,
          letterSpacing: '0.04em',
          color: 'var(--kr-limestone)',
        }}
      >
        KAUFMAN
        <br />
        ROSSIN
      </span>
    </span>
  )
}

/**
 * The three-sail chevron motif from the KR Intelligence welcome screen:
 * concave triangles stepping forward, each one brighter than the last.
 */
export function Chevrons({
  width = 520,
  style,
}: {
  width?: number
  style?: CSSProperties
}) {
  const sail = (x: number, fill: string, opacity: number) => (
    <path
      key={x}
      d={`M ${x} 0 L ${x + 150} 150 L ${x} 300 C ${x + 74} 225, ${x + 74} 75, ${x} 0 Z`}
      fill={fill}
      opacity={opacity}
    />
  )
  return (
    <svg
      viewBox="0 0 520 300"
      width={width}
      aria-hidden
      style={{ maxWidth: '100%', height: 'auto', ...style }}
    >
      {sail(10, '#5b9eac', 0.18)}
      {sail(160, '#5b9eac', 0.55)}
      {sail(310, '#5b9eac', 1)}
    </svg>
  )
}

export function Eyebrow({
  children,
  tone = 'brand',
}: {
  children: React.ReactNode
  tone?: 'brand' | 'olive' | 'signal'
}) {
  const cls = tone === 'brand' ? 'eyebrow' : `eyebrow is-${tone}`
  return <p className={cls}>{children}</p>
}

export function Badge({
  children,
  tone = 'brand',
}: {
  children: React.ReactNode
  tone?: 'brand' | 'olive' | 'signal' | 'quiet'
}) {
  return <span className={`badge is-${tone}`}>{children}</span>
}
