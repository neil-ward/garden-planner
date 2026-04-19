import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'
import { PLANT_BY_ID } from '../data/plants'
import { warningsByCellKey } from '../rules'
import { fitnessMap, topSuggestions, scoreToColor, scoreLabel, scoreCell } from '../fitness'

const MS_PER_DAY = 86400000

export default function GardenGrid({ profile, plantings, warnings = [], focusedWarning, hoveredPlantId, viewDate, onPlace, onSelect, selectedId }) {
  const svgRef = useRef(null)
  const wrapRef = useRef(null)
  const tipRef = useRef(null)
  const [size, setSize] = useState({ w: 800, h: 600 })

  useEffect(() => {
    if (!wrapRef.current) return
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect
      if (r.width > 0 && r.height > 0) setSize({ w: r.width, h: r.height })
    })
    ro.observe(wrapRef.current)
    return () => ro.disconnect()
  }, [])

  const padding = 24
  const cellSize = Math.max(
    24,
    Math.min(
      (size.w - padding * 2) / profile.width,
      (size.h - padding * 2) / profile.height
    )
  )
  const gridW = cellSize * profile.width
  const gridH = cellSize * profile.height
  const offsetX = (size.w - gridW) / 2
  const offsetY = (size.h - gridH) / 2

  // Build base SVG when structural inputs change.
  useEffect(() => {
    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const g = svg.append('g').attr('transform', `translate(${offsetX}, ${offsetY})`)

    const cells = []
    for (let y = 0; y < profile.height; y++) {
      for (let x = 0; x < profile.width; x++) cells.push({ x, y })
    }

    const warnMap = warningsByCellKey(warnings)
    const focusedCellKeys = new Set(
      (focusedWarning?.cells || []).map(c => `${c.x},${c.y}`)
    )

    g.append('g')
      .attr('class', 'cells')
      .selectAll('rect')
      .data(cells)
      .join('rect')
      .attr('class', d => {
        const k = `${d.x},${d.y}`
        const ws = warnMap.get(k) || []
        const cls = ['cell']
        if (ws.some(w => w.severity === 'error')) cls.push('warn-error')
        else if (ws.some(w => w.severity === 'warn')) cls.push('warn-warn')
        if (focusedCellKeys.has(k)) cls.push('warn-focus')
        return cls.join(' ')
      })
      .attr('data-x', d => d.x)
      .attr('data-y', d => d.y)
      .attr('x', d => d.x * cellSize)
      .attr('y', d => d.y * cellSize)
      .attr('width', cellSize)
      .attr('height', cellSize)
      .on('click', (event, d) => {
        const existing = plantings.find(p => p.x === d.x && p.y === d.y)
        onSelect(existing ? existing.id : null)
      })

    g.append('g')
      .selectAll('text.col-label')
      .data(d3.range(profile.width))
      .join('text')
      .attr('class', 'col-label')
      .attr('x', d => d * cellSize + cellSize / 2)
      .attr('y', -6)
      .attr('text-anchor', 'middle')
      .attr('font-size', 9)
      .attr('fill', '#888')
      .text(d => (d % 5 === 0 ? d + 1 : ''))

    g.append('g')
      .selectAll('text.row-label')
      .data(d3.range(profile.height))
      .join('text')
      .attr('class', 'row-label')
      .attr('x', -8)
      .attr('y', d => d * cellSize + cellSize / 2 + 3)
      .attr('text-anchor', 'end')
      .attr('font-size', 9)
      .attr('fill', '#888')
      .text(d => (d % 5 === 0 ? d + 1 : ''))

    // Plantings layer
    const plantG = g.append('g').attr('class', 'plantings')
    const groups = plantG
      .selectAll('g.plant')
      .data(plantings, d => d.id)
      .join('g')
      .attr('class', 'plant')
      .attr('transform', d => `translate(${d.x * cellSize}, ${d.y * cellSize})`)

    const stateOf = (d) => {
      if (!viewDate || !d.plantedDate) return 'growing'
      const planted = new Date(d.plantedDate)
      const harvest = new Date(planted.getTime() + (PLANT_BY_ID[d.plantId]?.daysToHarvest || 60) * MS_PER_DAY)
      if (viewDate < planted) return 'pre'
      if (viewDate > harvest) return 'past'
      return 'growing'
    }

    groups.each(function (d) {
      const meta = PLANT_BY_ID[d.plantId]
      if (!meta) return
      const sel = d3.select(this)
      const n = meta.perSqFt || 1
      const per = Math.round(Math.sqrt(n))
      const sub = cellSize / per
      const r = (sub / 2) * 0.78
      const st = stateOf(d)
      const opacity = st === 'pre' ? 0.18 : st === 'past' ? 0.5 : 1
      const desaturate = st === 'past'

      sel.append('rect')
        .attr('x', 1).attr('y', 1)
        .attr('width', cellSize - 2).attr('height', cellSize - 2)
        .attr('fill', desaturate ? '#888' : meta.color)
        .attr('fill-opacity', st === 'pre' ? 0.04 : 0.12)
        .attr('rx', 2)

      const positions = []
      for (let py = 0; py < per; py++) {
        for (let px = 0; px < per; px++) {
          positions.push({ cx: sub * px + sub / 2, cy: sub * py + sub / 2 })
        }
      }

      sel.append('g')
        .attr('opacity', opacity)
        .selectAll('circle')
        .data(positions)
        .join('circle')
        .attr('class', 'planting-circle')
        .attr('cx', p => p.cx)
        .attr('cy', p => p.cy)
        .attr('r', r)
        .attr('fill', desaturate ? '#999' : meta.color)
        .attr('stroke', 'rgba(0,0,0,0.25)')
        .attr('stroke-width', 1)

      sel.append('rect')
        .attr('class', 'selection-border')
        .attr('x', 0).attr('y', 0)
        .attr('width', cellSize).attr('height', cellSize)
        .attr('fill', 'none')
        .attr('stroke', d.id === selectedId ? '#1a1a1a' : 'transparent')
        .attr('stroke-width', 2)
        .attr('pointer-events', 'none')

      if (per === 1 && cellSize >= 32) {
        sel.append('text')
          .attr('x', cellSize / 2)
          .attr('y', cellSize / 2 + 3)
          .attr('text-anchor', 'middle')
          .attr('font-size', Math.max(8, cellSize * 0.18))
          .attr('font-weight', 600)
          .attr('fill', '#fff')
          .attr('pointer-events', 'none')
          .text(meta.name.length > 8 ? meta.name.slice(0, 7) + '…' : meta.name)
      } else if (cellSize >= 40) {
        sel.append('text')
          .attr('x', cellSize - 4)
          .attr('y', 10)
          .attr('text-anchor', 'end')
          .attr('font-size', 9)
          .attr('font-weight', 700)
          .attr('fill', '#444')
          .attr('pointer-events', 'none')
          .text(`×${n}`)
      }

      sel.on('click', (event) => {
        event.stopPropagation()
        onSelect(d.id)
      })
    })

    // Two overlay layers, painted independently to avoid mid-drag rebuilds.
    g.append('g').attr('class', 'fitness-overlay')
    g.append('g').attr('class', 'suggestion-overlay')
  }, [profile, plantings, warnings, focusedWarning, viewDate, size, selectedId, cellSize, offsetX, offsetY])

  // Fitness paint: when a plant is being considered (palette hovered or dragged),
  // paint every empty cell with score-based color and pulse the top suggestions.
  useEffect(() => {
    const root = d3.select(svgRef.current).select('g')
    const overlay = root.select('.fitness-overlay')
    const sugg = root.select('.suggestion-overlay')
    overlay.selectAll('*').remove()
    sugg.selectAll('*').remove()
    if (!hoveredPlantId) return

    const map = fitnessMap(hoveredPlantId, profile, plantings, viewDate)
    const occupiedKeys = new Set(plantings.map(p => `${p.x},${p.y}`))

    for (const [key, s] of map) {
      const [x, y] = key.split(',').map(Number)
      const c = scoreToColor(s.score)
      const isOccupied = occupiedKeys.has(key)
      overlay.append('rect')
        .attr('x', x * cellSize + 2)
        .attr('y', y * cellSize + 2)
        .attr('width', cellSize - 4)
        .attr('height', cellSize - 4)
        .attr('fill', c.fill)
        .attr('fill-opacity', isOccupied ? 0.12 : 0.32)
        .attr('stroke', c.stroke)
        .attr('stroke-opacity', 0.5)
        .attr('stroke-width', 1)
        .attr('rx', 2)
        .attr('pointer-events', 'none')
    }

    const top = topSuggestions(map, 5)
    for (const s of top) {
      sugg.append('rect')
        .attr('class', 'suggestion-pulse')
        .attr('x', s.x * cellSize + 4)
        .attr('y', s.y * cellSize + 4)
        .attr('width', cellSize - 8)
        .attr('height', cellSize - 8)
        .attr('fill', 'none')
        .attr('stroke', '#196f3d')
        .attr('stroke-width', 3)
        .attr('rx', 3)
        .attr('pointer-events', 'none')
    }
  }, [hoveredPlantId, plantings, profile, viewDate, cellSize])

  const cellFromEvent = (e) => {
    if (!svgRef.current) return null
    const rect = svgRef.current.getBoundingClientRect()
    const x = Math.floor((e.clientX - rect.left - offsetX) / cellSize)
    const y = Math.floor((e.clientY - rect.top - offsetY) / cellSize)
    if (x < 0 || y < 0 || x >= profile.width || y >= profile.height) return null
    return { x, y }
  }

  const setHoverLine = (cell, mode) => {
    const cells = d3.select(svgRef.current).selectAll('.cells rect')
    cells.classed('drop-target', false).classed('row-target', false).classed('col-target', false)
    if (!cell) return
    if (mode === 'row') cells.filter(d => d.y === cell.y).classed('row-target', true)
    else if (mode === 'col') cells.filter(d => d.x === cell.x).classed('col-target', true)
    else cells.filter(d => d.x === cell.x && d.y === cell.y).classed('drop-target', true)
  }

  // Floating cursor tooltip — purely DOM, no React state.
  const showTip = (e, plantId, cell) => {
    if (!tipRef.current || !plantId || !cell) {
      if (tipRef.current) tipRef.current.style.display = 'none'
      return
    }
    const score = require_score(plantId, cell, plantings, profile, viewDate)
    if (!score) return
    const tip = tipRef.current
    const wrap = wrapRef.current.getBoundingClientRect()
    const labelClass = score.score >= 60 ? 'good' : score.score >= 40 ? 'meh' : 'bad'
    tip.className = `cursor-tip ${labelClass}`
    tip.style.display = 'block'
    tip.style.left = (e.clientX - wrap.left + 14) + 'px'
    tip.style.top = (e.clientY - wrap.top + 14) + 'px'
    const issuesHTML = score.issues.map(i => `<div class="tip-row bad">⚠ ${i}</div>`).join('')
    const boostsHTML = score.boosts.map(b => `<div class="tip-row good">✓ ${b}</div>`).join('')
    tip.innerHTML = `
      <div class="tip-head">
        <span class="tip-score">${score.score}</span>
        <span class="tip-label">${scoreLabel(score.score)}</span>
      </div>
      ${boostsHTML}${issuesHTML}
      ${score.score >= 80 ? '<div class="tip-row good">✓ Great spot!</div>' : ''}
    `
  }
  const hideTip = () => { if (tipRef.current) tipRef.current.style.display = 'none' }

  return (
    <div
      ref={wrapRef}
      className="canvas-area"
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'copy'
        const cell = cellFromEvent(e)
        const mode = e.shiftKey ? 'row' : e.altKey ? 'col' : 'cell'
        setHoverLine(cell, mode)
        showTip(e, hoveredPlantId, cell)
      }}
      onDragLeave={(e) => {
        if (e.target === e.currentTarget) {
          setHoverLine(null, 'cell')
          hideTip()
        }
      }}
      onDrop={(e) => {
        e.preventDefault()
        const plantId = e.dataTransfer.getData('text/plain')
        const cell = cellFromEvent(e)
        setHoverLine(null, 'cell')
        hideTip()
        if (!cell || !plantId) return
        if (e.shiftKey) {
          for (let x = 0; x < profile.width; x++) onPlace(plantId, x, cell.y)
        } else if (e.altKey) {
          for (let y = 0; y < profile.height; y++) onPlace(plantId, cell.x, y)
        } else {
          onPlace(plantId, cell.x, cell.y)
        }
      }}
    >
      <svg ref={svgRef} />
      <div ref={tipRef} className="cursor-tip" style={{ display: 'none' }} />
    </div>
  )
}

function require_score(plantId, cell, plantings, profile, viewDate) {
  if (!plantId || !cell) return null
  return scoreCell(plantId, cell.x, cell.y, plantings, profile, viewDate)
}
