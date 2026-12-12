/** Boxes on top of a page: click to select, drag to move, corners to resize, the knob to rotate, draw new ones. */
import React, { useRef, useState } from 'react';
import { cn } from '../lib/utils';
import type { Box } from '../types';

const MIN_SIZE = 8;   // image pixels; anything smaller is a stray click, not a box
const SNAP = 15;      // degrees, with Shift held
const CORNERS = ['nw', 'ne', 'sw', 'se'] as const;
type Corner = typeof CORNERS[number];
type Point = { x: number; y: number };

export type LayerBox = { id: string; box: Box; rotation?: number; erase?: boolean };

type Drag =
  | { kind: 'draw'; start: Point; box: Box }
  | { kind: 'move'; id: string; start: Point; origin: Box; box: Box; rotation: number }
  | { kind: 'resize'; id: string; corner: Corner; origin: Box; box: Box; rotation: number }
  | { kind: 'rotate'; id: string; origin: Box; box: Box; start: number; rotation: number };

const CORNER_CLASS: Record<Corner, string> = {
  nw: '-left-1.5 -top-1.5 cursor-nwse-resize',
  ne: '-right-1.5 -top-1.5 cursor-nesw-resize',
  sw: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
  se: '-bottom-1.5 -right-1.5 cursor-nwse-resize',
};

const normalise = (a: Point, b: Point): Box => ({
  x1: Math.round(Math.min(a.x, b.x)), y1: Math.round(Math.min(a.y, b.y)),
  x2: Math.round(Math.max(a.x, b.x)), y2: Math.round(Math.max(a.y, b.y)),
});

const isBigEnough = (b: Box) => b.x2 - b.x1 >= MIN_SIZE && b.y2 - b.y1 >= MIN_SIZE;
const centre = (b: Box): Point => ({ x: (b.x1 + b.x2) / 2, y: (b.y1 + b.y2) / 2 });
const tidyAngle = (deg: number) => ((deg + 540) % 360) - 180;

export const BoxLayer: React.FC<{
  boxes: LayerBox[];
  size: { w: number; h: number };     // the image's real pixel size
  selectedId: string | null;
  drawing: boolean;
  onSelect: (id: string | null) => void;
  onChange: (id: string, box: Box, rotation: number) => void;
  onCreate: (box: Box) => void;
  onPreview?: (id: string | null, box: Box | null, rotation?: number) => void;   // while a box is dragged
}> = ({ boxes, size, selectedId, drawing, onSelect, onChange, onCreate, onPreview }) => {
  const layer = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);

  // The layer is scaled with the image, so pointer positions convert back to image pixels here.
  const toImage = (e: React.PointerEvent): Point => {
    const r = layer.current!.getBoundingClientRect();
    return {
      x: Math.min(size.w, Math.max(0, (e.clientX - r.left) / r.width * size.w)),
      y: Math.min(size.h, Math.max(0, (e.clientY - r.top) / r.height * size.h)),
    };
  };

  const begin = (e: React.PointerEvent, next: Drag) => {
    e.stopPropagation();
    e.preventDefault();
    layer.current!.setPointerCapture(e.pointerId);
    setDrag(next);
  };

  const onLayerDown = (e: React.PointerEvent) => {
    if (drawing) {
      const start = toImage(e);
      begin(e, { kind: 'draw', start, box: normalise(start, start) });
    } else {
      onSelect(null);
    }
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toImage(e);
    if (drag.kind === 'draw') {
      setDrag({ ...drag, box: normalise(drag.start, p) });
      return;
    }
    let box = drag.box;
    let rotation = drag.rotation;
    if (drag.kind === 'move') {
      const w = drag.origin.x2 - drag.origin.x1;
      const h = drag.origin.y2 - drag.origin.y1;
      const x1 = Math.round(Math.min(size.w - w, Math.max(0, drag.origin.x1 + p.x - drag.start.x)));
      const y1 = Math.round(Math.min(size.h - h, Math.max(0, drag.origin.y1 + p.y - drag.start.y)));
      box = { x1, y1, x2: x1 + w, y2: y1 + h };
    } else if (drag.kind === 'resize' && !drag.rotation) {
      const fixed = {
        x: drag.corner.endsWith('w') ? drag.origin.x2 : drag.origin.x1,
        y: drag.corner.startsWith('n') ? drag.origin.y2 : drag.origin.y1,
      };
      box = normalise(fixed, p);
    } else if (drag.kind === 'resize') {
      // A turned box grows and shrinks about its centre, along its own sides.
      const c = centre(drag.origin);
      const a = -drag.rotation * Math.PI / 180;
      const dx = p.x - c.x, dy = p.y - c.y;
      const hw = Math.max(MIN_SIZE / 2, Math.abs(dx * Math.cos(a) - dy * Math.sin(a)));
      const hh = Math.max(MIN_SIZE / 2, Math.abs(dx * Math.sin(a) + dy * Math.cos(a)));
      box = normalise({ x: c.x - hw, y: c.y - hh }, { x: c.x + hw, y: c.y + hh });
    } else {
      const c = centre(drag.origin);
      const angle = Math.atan2(p.y - c.y, p.x - c.x) * 180 / Math.PI;
      rotation = tidyAngle(drag.start + angle);
      if (e.shiftKey) rotation = Math.round(rotation / SNAP) * SNAP;
      else if (Math.abs(rotation) < 3) rotation = 0;         // level is easy to hit
      rotation = Math.round(rotation * 10) / 10;
    }
    setDrag({ ...drag, box, rotation });
    onPreview?.(drag.id, box, rotation);
  };

  const onUp = () => {
    if (!drag) return;
    if (isBigEnough(drag.box)) {
      if (drag.kind === 'draw') onCreate(drag.box);
      else {
        const was = boxes.find((b) => b.id === drag.id);
        const moved = JSON.stringify(drag.box) !== JSON.stringify(drag.origin) || drag.rotation !== (was?.rotation ?? 0);
        if (moved) onChange(drag.id, drag.box, drag.rotation);
      }
    }
    setDrag(null);
    onPreview?.(null, null);
  };

  const place = (b: Box, rotation = 0): React.CSSProperties => ({
    left: `${b.x1 / size.w * 100}%`,
    top: `${b.y1 / size.h * 100}%`,
    width: `${(b.x2 - b.x1) / size.w * 100}%`,
    height: `${(b.y2 - b.y1) / size.h * 100}%`,
    transform: rotation ? `rotate(${rotation}deg)` : undefined,
  });

  return (
    <div
      ref={layer}
      data-testid="box-layer"
      className={cn('absolute inset-0 touch-none', drawing && 'cursor-crosshair')}
      onPointerDown={onLayerDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => { setDrag(null); onPreview?.(null, null); }}
    >
      {boxes.map(({ id, box, rotation = 0, erase }, index) => {
        const selected = id === selectedId;
        const live = drag && drag.kind !== 'draw' && drag.id === id ? drag : null;
        const shown = live ? live.box : box;
        const angle = live ? live.rotation : rotation;
        return (
          <div
            key={id}
            data-testid="box"
            role="button"
            aria-label={`Box ${index + 1}`}
            aria-pressed={selected}
            style={place(shown, angle)}
            className={cn(
              'absolute border-2',
              erase ? 'border-dashed border-amber-400 bg-amber-400/15'
                : selected ? 'border-primary bg-primary/10' : 'border-sky-400/80 hover:bg-sky-400/10',
              erase && selected && 'bg-amber-400/30',
              drawing ? 'pointer-events-none' : 'cursor-move',
            )}
            onPointerDown={(e) => {
              if (drawing) return;
              // Picking a box ends typing (the field saves on blur), so Delete acts on the box.
              (document.activeElement as HTMLElement | null)?.blur();
              onSelect(id);
              begin(e, { kind: 'move', id, start: toImage(e), origin: box, box, rotation });
            }}
          >
            <span className={cn(
              'absolute -left-0.5 -top-5 whitespace-nowrap rounded-sm px-1 text-[11px] font-semibold leading-4 text-white',
              erase ? 'bg-amber-600' : selected ? 'bg-primary' : 'bg-sky-600',
            )}>
              {index + 1}{erase && ' · erase'}{angle ? ` · ${Math.round(angle)}°` : ''}
            </span>
            {selected && CORNERS.map((corner) => (
              <span
                key={corner}
                data-testid={`handle-${corner}`}
                className={cn('absolute h-3 w-3 rounded-sm border border-white bg-primary', CORNER_CLASS[corner])}
                onPointerDown={(e) => begin(e, { kind: 'resize', id, corner, origin: box, box, rotation })}
              />
            ))}
            {selected && (
              <span
                data-testid="handle-rotate"
                role="slider"
                aria-label="Rotate box"
                aria-valuenow={Math.round(angle)}
                aria-valuemin={-180}
                aria-valuemax={180}
                title="Drag to rotate (Shift snaps to 15°)"
                className="absolute -top-8 left-1/2 h-3.5 w-3.5 -translate-x-1/2 cursor-grab rounded-full border-2 border-white bg-primary"
                onPointerDown={(e) => {
                  const c = centre(box);
                  const r = layer.current!.getBoundingClientRect();
                  const p = { x: (e.clientX - r.left) / r.width * size.w, y: (e.clientY - r.top) / r.height * size.h };
                  const grabbed = Math.atan2(p.y - c.y, p.x - c.x) * 180 / Math.PI;
                  begin(e, { kind: 'rotate', id, origin: box, box, start: rotation - grabbed, rotation });
                }}
              />
            )}
          </div>
        );
      })}
      {drag?.kind === 'draw' && <div className="absolute border-2 border-dashed border-primary bg-primary/10" style={place(drag.box)} />}
    </div>
  );
};
