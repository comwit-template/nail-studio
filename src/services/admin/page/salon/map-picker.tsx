'use client'

import type { Salon } from '@/lib/salon'

/** 약도에서 매장이 있는 자리를 눌러 정한다. */
export function MapPicker({ location, onMove }: { location: Salon['location']; onMove(spot: { x: number; y: number }): void }) {
  return (
    <div className="space-y-2">
      <p className="text-label text-soft-foreground">약도에서 매장 자리를 눌러 주세요.</p>
      <div
        role="presentation"
        className="relative max-w-xl cursor-crosshair"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          const at = (value: number, size: number) => Math.round((value / size) * 1000) / 10
          onMove({ x: at(event.clientX - box.left, box.width), y: at(event.clientY - box.top, box.height) })
        }}
      >
        <img src={location.map.url} alt="약도" className="w-full border border-border" />
        <span style={{ left: `${location.x}%`, top: `${location.y}%` }} className="pointer-events-none absolute size-4 -translate-1/2 rounded-full border-2 border-card bg-primary" />
      </div>
    </div>
  )
}
