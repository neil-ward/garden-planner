import { PLANT_BY_ID, KS_ZONES, SOIL_TYPES } from '../data/plants'
import { relationsFor } from '../rules'

export default function DetailPanel({ planting, onRemove, onUpdate, profile }) {
  if (!planting) {
    const soilTip = SOIL_TYPES.find(s => s.id === profile.soilType)?.tip
    return (
      <>
        <h2>Selection</h2>
        <p className="detail-empty">Drag a plant onto the grid, then click it to inspect.</p>
        <h2 style={{ marginTop: 20 }}>Soil Tip</h2>
        <p className="detail-empty">{soilTip}</p>
        <h2 style={{ marginTop: 20 }}>Zone Notes</h2>
        <p className="detail-empty">
          Zone {profile.zone} — last frost {KS_ZONES.find(z => z.id === profile.zone)?.lastFrost}.
          Cool-season crops (lettuce, spinach, peas) go in early; warm-season (tomato, pepper, okra) wait until after frost.
        </p>
      </>
    )
  }

  const meta = PLANT_BY_ID[planting.plantId]
  if (!meta) return null
  const rel = relationsFor(planting.plantId)
  const dateValue = planting.plantedDate ? planting.plantedDate.slice(0, 10) : ''

  return (
    <>
      <h2>Selection</h2>
      <div className="detail-card">
        <h3 style={{ color: meta.color }}>{meta.name}</h3>
        <div className="detail-row"><span>Family</span><span>{meta.family}</span></div>
        <div className="detail-row"><span>Cell</span><span>({planting.x + 1}, {planting.y + 1})</span></div>
        <div className="detail-row"><span>Spacing</span><span>{meta.spacing} ft</span></div>
        <div className="detail-row"><span>Per sq ft</span><span>{meta.perSqFt}</span></div>
        <div className="detail-row"><span>Sun</span><span>{meta.sun}</span></div>
        <div className="detail-row"><span>Water</span><span>{meta.water}</span></div>
        <div className="detail-row"><span>Soil pH</span><span>{meta.phRange?.join('–')}</span></div>
        <div className="detail-row"><span>Soil texture</span><span>{meta.soilPref?.join('/')}</span></div>
        <div className="detail-row"><span>Days to harvest</span><span>{meta.daysToHarvest}</span></div>

        <label style={{ display: 'block', marginTop: 8, fontSize: 11, color: '#5a5a5a', textTransform: 'uppercase' }}>
          Planted on
          <input
            type="date"
            value={dateValue}
            onChange={(e) => {
              const d = e.target.value ? new Date(e.target.value).toISOString() : null
              onUpdate(planting.id, { plantedDate: d })
            }}
            style={{ display: 'block', width: '100%', marginTop: 4, padding: '4px 6px', border: '1px solid #d0c8b0', borderRadius: 3, fontSize: 12 }}
          />
        </label>

        {rel.companions.length > 0 && (
          <div className="rel-section">
            <div className="rel-label">✓ Good neighbors</div>
            <div className="rel-chips">
              {rel.companions.slice(0, 8).map(c => (
                <span key={c.id} className="rel-chip" style={{ background: c.color }} title={c.name}>{c.name}</span>
              ))}
            </div>
          </div>
        )}
        {rel.antagonists.length > 0 && (
          <div className="rel-section">
            <div className="rel-label">✗ Avoid nearby</div>
            <div className="rel-chips">
              {rel.antagonists.slice(0, 8).map(c => (
                <span key={c.id} className="rel-chip antag" style={{ background: c.color }} title={c.name}>{c.name}</span>
              ))}
            </div>
          </div>
        )}

        <button className="remove-btn" onClick={() => onRemove(planting.id)}>Remove</button>
      </div>
    </>
  )
}
