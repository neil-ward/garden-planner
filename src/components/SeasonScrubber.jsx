import { useMemo } from 'react'

const MS_PER_DAY = 86400000
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function SeasonScrubber({ viewDate, onChange, year }) {
  const start = new Date(year, 0, 1)
  const end = new Date(year, 11, 31)
  const totalDays = Math.round((end - start) / MS_PER_DAY)
  const dayOffset = Math.round((viewDate - start) / MS_PER_DAY)

  const ticks = useMemo(() => {
    return MONTHS.map((m, i) => {
      const d = new Date(year, i, 1)
      return { label: m, offset: Math.round((d - start) / MS_PER_DAY) }
    })
  }, [year])

  const setOffset = (off) => {
    const clamped = Math.max(0, Math.min(totalDays, off))
    onChange(new Date(start.getTime() + clamped * MS_PER_DAY))
  }

  return (
    <div className="scrubber">
      <div className="scrubber-label">
        <span className="scrubber-date">
          {viewDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
        <button className="scrubber-today" onClick={() => onChange(new Date())}>Today</button>
      </div>
      <div className="scrubber-track-wrap">
        <input
          className="scrubber-range"
          type="range"
          min="0"
          max={totalDays}
          value={dayOffset}
          onChange={(e) => setOffset(+e.target.value)}
        />
        <div className="scrubber-ticks">
          {ticks.map((t) => (
            <span
              key={t.label}
              className="scrubber-tick"
              style={{ left: `${(t.offset / totalDays) * 100}%` }}
              onClick={() => setOffset(t.offset)}
            >
              {t.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
