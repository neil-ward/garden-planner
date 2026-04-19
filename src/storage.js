const KEY = 'garden-planner-state-v2'
const LEGACY_KEY = 'garden-planner-state-v1'

const DEFAULT_GARDEN = {
  profile: {
    name: 'My Kansas Garden',
    width: 12,
    height: 8,
    zone: '6b',
    soilType: 'loam',
    soilPh: 6.5
  },
  plantings: []
}

const DEFAULT_STORE = {
  activeId: 'g1',
  gardens: { g1: { id: 'g1', ...DEFAULT_GARDEN } }
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      // Hydrate any missing defaults on each garden's profile
      for (const id of Object.keys(parsed.gardens || {})) {
        parsed.gardens[id].profile = { ...DEFAULT_GARDEN.profile, ...parsed.gardens[id].profile }
      }
      return parsed
    }
    // Migrate legacy v1
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const lp = JSON.parse(legacy)
      const g = { id: 'g1', profile: { ...DEFAULT_GARDEN.profile, ...lp.profile }, plantings: lp.plantings || [] }
      return { activeId: 'g1', gardens: { g1: g } }
    }
  } catch {}
  return DEFAULT_STORE
}

export function saveStore(store) {
  localStorage.setItem(KEY, JSON.stringify(store))
}

export function exportStore(store) {
  return JSON.stringify(store, null, 2)
}

export function importStore(json) {
  const parsed = JSON.parse(json)
  if (!parsed.gardens || !parsed.activeId) throw new Error('Not a valid garden export')
  return parsed
}

export function newGarden(name = 'New Garden') {
  return { id: `g${Date.now().toString(36)}`, profile: { ...DEFAULT_GARDEN.profile, name }, plantings: [] }
}
