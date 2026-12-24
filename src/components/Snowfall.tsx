interface SnowflakeSpec {
  id: number
  leftPercent: number
  sizePx: number
  durationSec: number
  delaySec: number
  opacity: number
}

// Posições determinísticas (sem Math.random() no render para cumprir react-hooks/purity)
const SNOWFLAKES: SnowflakeSpec[] = Array.from({ length: 28 }, (_, i) => {
  const leftPercent = ((i * 37 + 11) % 98) + 1
  const sizePx = (i % 3 === 0 ? 6 : i % 2 === 0 ? 4 : 3)
  const durationSec = 9 + ((i * 7) % 10)
  const delaySec = -((i * 1.9) % 14)
  const opacity = i % 4 === 0 ? 0.9 : i % 2 === 0 ? 0.65 : 0.45
  return { id: i, leftPercent, sizePx, durationSec, delaySec, opacity }
})

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snow-flake"
          style={{
            left: `${flake.leftPercent}%`,
            width: `${flake.sizePx}px`,
            height: `${flake.sizePx}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.durationSec}s`,
            animationDelay: `${flake.delaySec}s`,
          }}
        />
      ))}
    </div>
  )
}
