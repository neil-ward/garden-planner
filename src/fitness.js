import { PLANT_BY_ID, KS_ZONES } from './data/plants'

const cheby = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))
const MS_PER_DAY = 86400000
const MONTHS = { Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11 }
const parseFrost = (str, year) => { const [m, d] = str.split(' '); return new Date(year, MONTHS[m], +d) }

// Score a hypothetical placement of plantId at (x,y).
// Returns { score: 0-100, issues: [], boosts: [], occupant: planting|null }
export function scoreCell(plantId, x, y, plantings, profile, viewDate) {
  const plant = PLANT_BY_ID[plantId]
  if (!plant) return { score: 0, issues: ['unknown plant'], boosts: [], occupant: null }

  let score = 70
  const issues = []
  const boosts = []

  const occupant = plantings.find(p => p.x === x && p.y === y)
  if (occupant && occupant.plantId !== plantId) {
    score -= 8
    issues.push(`Replaces ${PLANT_BY_ID[occupant.plantId]?.name || 'plant'}`)
  }

  // Adjacency (Chebyshev <= 1)
  for (const p of plantings) {
    if (p.x === x && p.y === y) continue
    if (cheby(p, { x, y }) > 1) continue
    const other = PLANT_BY_ID[p.plantId]
    if (!other) continue
    const isAntag =
      plant.antagonists?.includes(other.id) || plant.antagonists?.includes(other.family) ||
      other.antagonists?.includes(plant.id) || other.antagonists?.includes(plant.family)
    if (isAntag) {
      score -= 35
      issues.push(`Conflict: ${other.name}`)
      continue
    }
    const isComp =
      plant.companions?.includes(other.id) || plant.companions?.includes(other.family) ||
      other.companions?.includes(plant.id) || other.companions?.includes(plant.family)
    if (isComp) {
      score += 12
      boosts.push(`Companion: ${other.name}`)
    }
  }

  // Spacing crowding (this plant needs room AND existing nearby plants need room)
  if (plant.spacing > 1) {
    for (const p of plantings) {
      if (p.x === x && p.y === y) continue
      if (cheby(p, { x, y }) <= plant.spacing - 1) {
        score -= 10
        issues.push(`Needs ~${plant.spacing} ft of room`)
        break
      }
    }
  }

  // Soil pH
  if (plant.phRange && profile.soilPh != null) {
    const [lo, hi] = plant.phRange
    if (profile.soilPh < lo - 0.3 || profile.soilPh > hi + 0.3) {
      score -= 12
      issues.push(`Soil pH off (${profile.soilPh} vs ${lo}–${hi})`)
    }
  }
  // Soil texture
  if (plant.soilPref && !plant.soilPref.includes(profile.soilType)) {
    score -= 10
    issues.push(`Soil: prefers ${plant.soilPref.join('/')}`)
  }

  // Timing relative to viewDate (treat viewDate as intended plant date)
  if (viewDate && plant.plantWindow) {
    const zone = KS_ZONES.find(z => z.id === profile.zone)
    if (zone) {
      const lf = parseFrost(zone.lastFrost, viewDate.getFullYear())
      const offset = Math.round((viewDate - lf) / MS_PER_DAY)
      const [minOff, maxOff] = plant.plantWindow
      if (offset < minOff) {
        const days = minOff - offset
        score -= Math.min(25, Math.ceil(days / 4))
        issues.push(`Too early by ${days}d`)
      } else if (offset > maxOff) {
        const days = offset - maxOff
        score -= Math.min(25, Math.ceil(days / 4))
        issues.push(`Too late by ${days}d`)
      } else {
        score += 6
        boosts.push('In planting window')
      }
    }
  }

  return { score: Math.max(0, Math.min(100, score)), issues, boosts, occupant }
}

export function fitnessMap(plantId, profile, plantings, viewDate) {
  const map = new Map()
  for (let y = 0; y < profile.height; y++) {
    for (let x = 0; x < profile.width; x++) {
      map.set(`${x},${y}`, scoreCell(plantId, x, y, plantings, profile, viewDate))
    }
  }
  return map
}

export function topSuggestions(map, n = 5) {
  return [...map.entries()]
    .filter(([_, s]) => s.score >= 78)
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, n)
    .map(([k, v]) => { const [x, y] = k.split(',').map(Number); return { x, y, ...v } })
}

export function scoreToColor(score) {
  if (score >= 80) return { fill: '#27ae60', stroke: '#196f3d' }   // excellent
  if (score >= 60) return { fill: '#82c91e', stroke: '#5a8c0e' }   // good
  if (score >= 40) return { fill: '#f1c40f', stroke: '#b9960b' }   // workable
  if (score >= 20) return { fill: '#e67e22', stroke: '#a0531c' }   // poor
  return { fill: '#c0392b', stroke: '#922b21' }                     // bad
}

export function scoreLabel(score) {
  if (score >= 80) return 'Excellent'
  if (score >= 60) return 'Good'
  if (score >= 40) return 'Workable'
  if (score >= 20) return 'Poor'
  return 'Avoid'
}

// Garden-wide health: 100 - errors*15 - warns*5, floored at 0
export function gardenHealth(warnings) {
  const errs = warnings.filter(w => w.severity === 'error').length
  const warns = warnings.filter(w => w.severity === 'warn').length
  return Math.max(0, 100 - errs * 15 - warns * 4)
}
