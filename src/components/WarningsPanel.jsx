export default function WarningsPanel({ warnings, onFocus }) {
  if (warnings.length === 0) {
    return (
      <>
        <h2>Warnings</h2>
        <p className="detail-empty" style={{ color: '#2d5016' }}>✓ No conflicts detected.</p>
      </>
    )
  }
  const errors = warnings.filter(w => w.severity === 'error')
  const warns = warnings.filter(w => w.severity === 'warn')
  return (
    <>
      <h2>Warnings ({warnings.length})</h2>
      <div className="warning-list">
        {errors.map(w => (
          <div key={w.id} className="warning-item error" onClick={() => onFocus(w)}>
            <span className="warning-dot" />
            <span>{w.message}</span>
          </div>
        ))}
        {warns.map(w => (
          <div key={w.id} className="warning-item warn" onClick={() => onFocus(w)}>
            <span className="warning-dot" />
            <span>{w.message}</span>
          </div>
        ))}
      </div>
    </>
  )
}
