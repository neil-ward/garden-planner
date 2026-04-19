import { KS_ZONES, SOIL_TYPES } from '../data/plants'

export default function ProfilePanel({ profile, onChange }) {
  const update = (patch) => onChange({ ...profile, ...patch })

  return (
    <div className="profile-form">
      <h2>Garden Profile</h2>
      <label>
        Name
        <input
          value={profile.name}
          onChange={(e) => update({ name: e.target.value })}
        />
      </label>
      <label>
        Width (ft)
        <input
          type="number"
          min="1"
          max="60"
          value={profile.width}
          onChange={(e) => update({ width: Math.max(1, Math.min(60, +e.target.value || 1)) })}
        />
      </label>
      <label>
        Height (ft)
        <input
          type="number"
          min="1"
          max="60"
          value={profile.height}
          onChange={(e) => update({ height: Math.max(1, Math.min(60, +e.target.value || 1)) })}
        />
      </label>
      <label>
        Hardiness Zone
        <select value={profile.zone} onChange={(e) => update({ zone: e.target.value })}>
          {KS_ZONES.map((z) => (
            <option key={z.id} value={z.id}>{z.label}</option>
          ))}
        </select>
      </label>
      <label>
        Soil Type
        <select value={profile.soilType} onChange={(e) => update({ soilType: e.target.value })}>
          {SOIL_TYPES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      </label>
      <label>
        Soil pH
        <input
          type="number"
          step="0.1"
          min="4"
          max="9"
          value={profile.soilPh}
          onChange={(e) => update({ soilPh: Math.max(4, Math.min(9, +e.target.value || 6.5)) })}
        />
      </label>
    </div>
  )
}
