import { PLANTS } from '../data/plants'

export default function PlantPalette({ onHover, onDragStart }) {
  return (
    <>
      <h2>Plants</h2>
      <div className="plant-list">
        {PLANTS.map((p) => (
          <div
            key={p.id}
            className="plant-card"
            draggable
            onMouseEnter={() => onHover?.(p.id)}
            onMouseLeave={() => onHover?.(null)}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/plain', p.id)
              e.dataTransfer.effectAllowed = 'copy'
              onDragStart?.(p.id)
              onHover?.(p.id)
            }}
            onDragEnd={() => onHover?.(null)}
            title={`${p.name} — ${p.family}, ${p.sun} sun`}
          >
            <span className="plant-swatch" style={{ background: p.color }} />
            <span className="plant-name">{p.name}</span>
            <span className="plant-meta">{p.family}</span>
          </div>
        ))}
      </div>
    </>
  )
}
