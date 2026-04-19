import { PLANT_BY_ID, KS_ZONES, SOIL_TYPES } from './data/plants'

// Each warning: { id, severity, code, message, plantingIds: [], cells: [{x,y}] }
// severity: 'error' (will likely harm growth) or 'warn' (suboptimal)

const cheby = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))

const isAntagonistOf = (a, b) => {
  // a's antagonists list contains b.id or b.family
  if (!a.antagonists) return false
  return a.antagonists.includes(b.id) || a.antagonists.includes(b.family)
}

const isCompanionOf = (a, b) => {
  if (!a.companions) return false
  return a.companions.includes(b.id) || a.companions.includes(b.family)
}

const dayOfYear = (d) => {
  const start = new Date(d.getFullYear(), 0, 0)
  return Math.floor((d - start) / 86400000)
}

const MONTHS = { Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11 }
const parseFrost = (str, year) => {
  const [m, d] = str.split(' ')
  return new Date(year, MONTHS[m], +d)
}

export function validate(plantings, profile) {
  const warnings = []
  const zone = KS_ZONES.find(z => z.id === profile.zone)
  const year = new Date().getFullYear()
  const lastFrost = zone ? parseFrost(zone.lastFrost, year) : null
  const lastFrostDoy = lastFrost ? dayOfYear(lastFrost) : null

  // Decorate plantings with metadata
  const decorated = plantings
    .map(p => ({ ...p, meta: PLANT_BY_ID[p.plantId] }))
    .filter(p => p.meta)

  // 1. Adjacency: antagonists touching (Chebyshev <= 1)
  for (let i = 0; i < decorated.length; i++) {
    for (let j = i + 1; j < decorated.length; j++) {
      const a = decorated[i], b = decorated[j]
      if (a.meta.id === b.meta.id) continue // same plant ok
      if (cheby(a, b) > 1) continue
      if (isAntagonistOf(a.meta, b.meta) || isAntagonistOf(b.meta, a.meta)) {
        warnings.push({
          id: `antag_${a.id}_${b.id}`,
          severity: 'error',
          code: 'antagonist',
          message: `${a.meta.name} and ${b.meta.name} are incompatible neighbors — they suppress each other's growth.`,
          plantingIds: [a.id, b.id],
          cells: [{ x: a.x, y: a.y }, { x: b.x, y: b.y }]
        })
      }
    }
  }

  // 2. Spacing: large plants crowded
  for (const p of decorated) {
    if (p.meta.spacing <= 1) continue
    const minGap = p.meta.spacing - 1
    for (const q of decorated) {
      if (q.id === p.id) continue
      if (q.meta.id === p.meta.id) continue
      const d = cheby(p, q)
      if (d <= minGap) {
        const id = `space_${[p.id, q.id].sort().join('_')}`
        if (warnings.some(w => w.id === id)) continue
        warnings.push({
          id,
          severity: 'warn',
          code: 'spacing',
          message: `${p.meta.name} needs ~${p.meta.spacing} ft of room — ${q.meta.name} is too close.`,
          plantingIds: [p.id, q.id],
          cells: [{ x: p.x, y: p.y }, { x: q.x, y: q.y }]
        })
      }
    }
  }

  // 3. Timing: planted date outside plant window for zone
  if (lastFrostDoy != null) {
    for (const p of decorated) {
      if (!p.plantedDate || !p.meta.plantWindow) continue
      const planted = new Date(p.plantedDate)
      const offset = dayOfYear(planted) - lastFrostDoy
      const [minOff, maxOff] = p.meta.plantWindow
      if (offset < minOff || offset > maxOff) {
        const direction = offset < minOff ? 'too early' : 'too late'
        const days = Math.abs(offset < minOff ? minOff - offset : offset - maxOff)
        warnings.push({
          id: `time_${p.id}`,
          severity: 'warn',
          code: 'timing',
          message: `${p.meta.name} planted ${direction} for Zone ${profile.zone} (${days} day${days === 1 ? '' : 's'} outside window).`,
          plantingIds: [p.id],
          cells: [{ x: p.x, y: p.y }]
        })
      }
    }
  }

  // 4. Soil pH mismatch
  for (const p of decorated) {
    if (!p.meta.phRange) continue
    const [lo, hi] = p.meta.phRange
    const ph = profile.soilPh
    if (ph < lo - 0.3 || ph > hi + 0.3) {
      const need = ph < lo ? `add lime (raise pH toward ${lo})` : `add sulfur or peat (lower pH toward ${hi})`
      warnings.push({
        id: `ph_${p.id}`,
        severity: 'warn',
        code: 'soil-ph',
        message: `${p.meta.name} prefers pH ${lo}–${hi}; soil is ${ph}. Amend: ${need}.`,
        plantingIds: [p.id],
        cells: [{ x: p.x, y: p.y }]
      })
    }
  }

  // 5. Soil texture mismatch
  for (const p of decorated) {
    if (!p.meta.soilPref || p.meta.soilPref.length === 0) continue
    if (!p.meta.soilPref.includes(profile.soilType)) {
      const soilLabel = SOIL_TYPES.find(s => s.id === profile.soilType)?.id || profile.soilType
      warnings.push({
        id: `soil_${p.id}`,
        severity: 'warn',
        code: 'soil-texture',
        message: `${p.meta.name} prefers ${p.meta.soilPref.join('/')} soil — yours is ${soilLabel}. Amend with compost or raised beds.`,
        plantingIds: [p.id],
        cells: [{ x: p.x, y: p.y }]
      })
    }
  }

  return warnings
}

// Helper: list of companions/antagonists for a given plant id, by family-aware match.
export function relationsFor(plantId) {
  const p = PLANT_BY_ID[plantId]
  if (!p) return { companions: [], antagonists: [] }
  const isMatch = (other, list) =>
    list?.includes(other.id) || list?.includes(other.family)
  const companions = Object.values(PLANT_BY_ID).filter(o => o.id !== p.id && isMatch(o, p.companions))
  const antagonists = Object.values(PLANT_BY_ID).filter(o => o.id !== p.id && isMatch(o, p.antagonists))
  return { companions, antagonists }
}

export function warningsByCellKey(warnings) {
  const map = new Map()
  for (const w of warnings) {
    for (const c of w.cells) {
      const k = `${c.x},${c.y}`
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(w)
    }
  }
  return map
}
