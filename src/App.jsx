import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { loadStore, saveStore, exportStore, importStore, newGarden } from './storage'
import ProfilePanel from './components/ProfilePanel'
import PlantPalette from './components/PlantPalette'
import GardenGrid from './components/GardenGrid'
import DetailPanel from './components/DetailPanel'
import WarningsPanel from './components/WarningsPanel'
import SeasonScrubber from './components/SeasonScrubber'
import { KS_ZONES } from './data/plants'
import { validate } from './rules'
import { gardenHealth } from './fitness'

let nextId = 1
const mkId = () => `pl_${Date.now().toString(36)}_${nextId++}`

const HISTORY_LIMIT = 30

export default function App() {
  const [store, setStoreRaw] = useState(() => loadStore())
  const [selectedId, setSelectedId] = useState(null)
  const [focusedWarning, setFocusedWarning] = useState(null)
  const [hoveredPlantId, setHoveredPlantId] = useState(null)
  const [viewDate, setViewDate] = useState(() => new Date())
  const focusTimer = useRef(null)
  const fileInputRef = useRef(null)
  const undoStack = useRef([])
  const redoStack = useRef([])
  const [historyTick, setHistoryTick] = useState(0)

  // setStore wrapper that records history for undo
  const setStore = useCallback((updater, opts = {}) => {
    setStoreRaw(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      if (!opts.skipHistory && next !== prev) {
        undoStack.current.push(prev)
        if (undoStack.current.length > HISTORY_LIMIT) undoStack.current.shift()
        redoStack.current = []
        setHistoryTick(t => t + 1)
      }
      return next
    })
  }, [])

  const undo = useCallback(() => {
    if (undoStack.current.length === 0) return
    setStoreRaw(prev => {
      const past = undoStack.current.pop()
      redoStack.current.push(prev)
      setHistoryTick(t => t + 1)
      return past
    })
    setSelectedId(null)
  }, [])

  const redo = useCallback(() => {
    if (redoStack.current.length === 0) return
    setStoreRaw(prev => {
      const future = redoStack.current.pop()
      undoStack.current.push(prev)
      setHistoryTick(t => t + 1)
      return future
    })
    setSelectedId(null)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      const mod = e.metaKey || e.ctrlKey
      if (!mod) return
      if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
      else if ((e.key === 'z' && e.shiftKey) || e.key === 'y') { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [undo, redo])

  useEffect(() => { saveStore(store) }, [store])

  const garden = store.gardens[store.activeId]
  const profile = garden.profile
  const plantings = garden.plantings

  const updateGarden = (mutator) => {
    setStore(s => {
      const g = s.gardens[s.activeId]
      const next = mutator(g)
      return { ...s, gardens: { ...s.gardens, [s.activeId]: next } }
    })
  }

  const setProfile = (newProfile) => updateGarden(g => ({ ...g, profile: newProfile }))

  const place = (plantId, x, y) => {
    updateGarden(g => {
      const filtered = g.plantings.filter(p => !(p.x === x && p.y === y))
      const planting = { id: mkId(), plantId, x, y, plantedDate: new Date().toISOString() }
      return { ...g, plantings: [...filtered, planting] }
    })
  }

  const remove = (id) => {
    updateGarden(g => ({ ...g, plantings: g.plantings.filter(p => p.id !== id) }))
    if (selectedId === id) setSelectedId(null)
  }

  const updatePlanting = (id, patch) => {
    updateGarden(g => ({
      ...g,
      plantings: g.plantings.map(p => p.id === id ? { ...p, ...patch } : p)
    }))
  }

  const clearAll = () => {
    if (confirm('Clear all plantings in this garden?')) {
      updateGarden(g => ({ ...g, plantings: [] }))
      setSelectedId(null)
    }
  }

  const focusWarning = (w) => {
    setFocusedWarning(w)
    clearTimeout(focusTimer.current)
    focusTimer.current = setTimeout(() => setFocusedWarning(null), 2500)
  }

  const switchGarden = (id) => {
    setStore(s => ({ ...s, activeId: id }))
    setSelectedId(null)
  }

  const addGarden = () => {
    const name = prompt('Name for new garden:', 'New Garden')
    if (!name) return
    const g = newGarden(name)
    setStore(s => ({ activeId: g.id, gardens: { ...s.gardens, [g.id]: g } }))
    setSelectedId(null)
  }

  const deleteGarden = () => {
    if (Object.keys(store.gardens).length === 1) {
      alert('Cannot delete the only garden.')
      return
    }
    if (!confirm(`Delete garden "${profile.name}"?`)) return
    setStore(s => {
      const { [s.activeId]: _, ...rest } = s.gardens
      const newActive = Object.keys(rest)[0]
      return { activeId: newActive, gardens: rest }
    })
    setSelectedId(null)
  }

  const handleExport = () => {
    const blob = new Blob([exportStore(store)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `garden-planner-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const next = importStore(reader.result)
        setStore(next)
        setSelectedId(null)
      } catch (err) {
        alert('Import failed: ' + err.message)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const warnings = useMemo(() => validate(plantings, profile), [plantings, profile])
  const selected = plantings.find(p => p.id === selectedId)
  const zone = KS_ZONES.find(z => z.id === profile.zone)
  const errCount = warnings.filter(w => w.severity === 'error').length
  const health = gardenHealth(warnings)
  const healthColor = health >= 80 ? '#27ae60' : health >= 50 ? '#d68910' : '#c0392b'
  const canUndo = undoStack.current.length > 0
  const canRedo = redoStack.current.length > 0

  return (
    <div className="app">
      <header className="topbar">
        <h1>🌱 {profile.name}</h1>
        <select
          className="garden-switch"
          value={store.activeId}
          onChange={(e) => switchGarden(e.target.value)}
          title="Switch garden"
        >
          {Object.values(store.gardens).map(g => (
            <option key={g.id} value={g.id}>{g.profile.name}</option>
          ))}
        </select>
        <button onClick={addGarden} title="New garden">+ New</button>
        <button onClick={deleteGarden} title="Delete current garden">Delete</button>
        <span className="meta">
          {profile.width}×{profile.height} ft · Zone {profile.zone} · Last frost {zone?.lastFrost}
        </span>
        <span className="meta">Soil: {profile.soilType} · pH {profile.soilPh}</span>
        <span className="meta">{plantings.length} planting{plantings.length === 1 ? '' : 's'}</span>
        <span className="meta health-badge" style={{ background: healthColor }}>
          ♥ {health}
        </span>
        {warnings.length > 0 && (
          <span className="meta badge" style={{ background: errCount ? '#c0392b' : '#d68910' }}>
            {warnings.length} warning{warnings.length === 1 ? '' : 's'}
          </span>
        )}
        <span className="meta">Drop · Shift=row · Alt=col</span>
        <div style={{ flex: 1 }} />
        <button onClick={undo} disabled={!canUndo} title="Undo (⌘Z)">↶ Undo</button>
        <button onClick={redo} disabled={!canRedo} title="Redo (⌘⇧Z)">↷ Redo</button>
        <button onClick={() => fileInputRef.current?.click()}>Import</button>
        <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImport} />
        <button onClick={handleExport}>Export</button>
        <button onClick={clearAll}>Clear grid</button>
      </header>

      <aside className="sidebar">
        <ProfilePanel profile={profile} onChange={setProfile} />
        <PlantPalette onHover={setHoveredPlantId} />
      </aside>

      <div className="grid-and-scrubber">
        <GardenGrid
          profile={profile}
          plantings={plantings}
          warnings={warnings}
          focusedWarning={focusedWarning}
          hoveredPlantId={hoveredPlantId}
          viewDate={viewDate}
          onPlace={place}
          onSelect={setSelectedId}
          selectedId={selectedId}
        />
        <SeasonScrubber
          viewDate={viewDate}
          onChange={setViewDate}
          year={viewDate.getFullYear()}
        />
      </div>

      <aside className="sidebar right">
        <WarningsPanel warnings={warnings} onFocus={focusWarning} />
        <DetailPanel planting={selected} onRemove={remove} onUpdate={updatePlanting} profile={profile} />
      </aside>
    </div>
  )
}
