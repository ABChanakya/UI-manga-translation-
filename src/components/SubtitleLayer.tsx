/** The English subtitle beside a sound effect, as something to grab: drag to move it, the round knob
 *  to turn it (Shift snaps to 15°), a corner to make it bigger or smaller. It is drawn live while
 *  it moves; the page image catches up a moment after (the editor's usual rebuild). */
import React, { useEffect, useRef, useState } from 'react';
import { api, type LetterItem, type PageLetters, type SfxPlace } from '../lib/api';
import { LettersOverlay } from './LettersOverlay';

type Point = { x: number; y: number };
type Shape = { c: Point; rotation: number; ratio: number };      // ratio: size now ÷ size when the page was last built
type Drag =
  | { kind: 'move'; grab: Point; from: Point }
  | { kind: 'turn'; offset: number }
  | { kind: 'size'; from: number; ratio: number };

const SNAP = 15;
const SCALE_MIN = 0.4, SCALE_MAX = 4;      // as the server's (src/api/bubbles.py)
const tidy = (deg: number) => ((deg + 540) % 360) - 180;

/** The item as it looks at `shape`: lines moved with the centre and grown about it. */
function shaped(item: LetterItem, shape: Shape): LetterItem {
  const [cx, cy] = item.centre;
  const r = shape.ratio;
  return {
    ...item, rotation: shape.rotation, centre: [shape.c.x, shape.c.y], size: item.size * r,
    stroke_width: item.stroke_width * r,
    lines: item.lines.map((l) => ({ ...l, x: shape.c.x + (l.x - cx) * r, y: shape.c.y + (l.y - cy) * r })),
  };
}

export const SubtitleLayer: React.FC<{
  pageId: number;
  version: number;                    // changes when the page was rebuilt
  size: { w: number; h: number };     // the image's real pixel size
  selectedId: string | null;          // the selected box
  place: SfxPlace | undefined;        // that box's saved place
  onPlace: (id: string, place: SfxPlace) => void;
  onTaken: (id: string | null) => void;    // the subtitle this layer draws itself, so the page's own copy is hidden
}> = ({ pageId, version, size, selectedId, place, onPlace, onTaken }) => {
  const [letters, setLetters] = useState<PageLetters | null>(null);
  const [held, setHeld] = useState<{ id: string; shape: Shape } | null>(null);   // where it was dropped, until the page catches up
  const [drag, setDrag] = useState<{ drag: Drag; shape: Shape } | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    api.getPageLetters(pageId).then((r) => { if (current) { setLetters(r); setHeld(null); } }).catch(() => { if (current) setLetters(null); });
    return () => { current = false; };
  }, [pageId, version]);

  const item = selectedId ? letters?.items.find((i) => i.kind === 'subtitle' && String(i.id) === selectedId) : undefined;
  useEffect(() => { onTaken(item ? selectedId : null); }, [item, selectedId, onTaken]);
  useEffect(() => () => onTaken(null), [onTaken]);
  if (!item || !letters || !selectedId) return null;

  const box = item.box ?? [item.centre[0] - 40, item.centre[1] - 15, item.centre[0] + 40, item.centre[1] + 15];
  const home: Shape = { c: { x: item.centre[0], y: item.centre[1] }, rotation: item.rotation, ratio: 1 };
  const shape = drag?.shape ?? (held?.id === selectedId ? held.shape : home);
  const w = (box[2] - box[0]) * shape.ratio, h = (box[3] - box[1]) * shape.ratio;
  const baseScale = place?.scale ?? 1;

  const toImage = (e: React.PointerEvent): Point => {
    const r = layer.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * size.w, y: (e.clientY - r.top) / r.height * size.h };
  };
  const begin = (e: React.PointerEvent, next: Drag) => {
    e.stopPropagation();
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
    handle.current!.setPointerCapture(e.pointerId);
    setDrag({ drag: next, shape });
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toImage(e), s = drag.shape, d = drag.drag;
    if (d.kind === 'move') {
      setDrag({ drag: d, shape: { ...s, c: {
        x: Math.min(size.w, Math.max(0, d.from.x + p.x - d.grab.x)), y: Math.min(size.h, Math.max(0, d.from.y + p.y - d.grab.y)) } } });
    } else if (d.kind === 'turn') {
      let rotation = tidy(d.offset + Math.atan2(p.y - s.c.y, p.x - s.c.x) * 180 / Math.PI);
      if (e.shiftKey) rotation = Math.round(rotation / SNAP) * SNAP;
      else if (Math.abs(rotation) < 3) rotation = 0;          // level is easy to hit
      setDrag({ drag: d, shape: { ...s, rotation: Math.round(rotation * 10) / 10 } });
    } else {
      const ratio = Math.hypot(p.x - s.c.x, p.y - s.c.y) / Math.max(1, d.from) * d.ratio;
      const kept = Math.min(SCALE_MAX / baseScale, Math.max(SCALE_MIN / baseScale, ratio));
      setDrag({ drag: d, shape: { ...s, ratio: kept } });
    }
  };
  const onUp = () => {
    if (!drag) return;
    const s = drag.shape, moved = drag.drag.kind === 'move';
    setHeld({ id: selectedId, shape: s });
    setDrag(null);
    // Only moved when it was dragged: turning or resizing alone keeps the app's own place.
    onPlace(selectedId, {
      x: moved ? Math.round(s.c.x) : place?.x ?? null, y: moved ? Math.round(s.c.y) : place?.y ?? null,
      rotation: s.rotation, scale: Math.round(baseScale * s.ratio * 1000) / 1000,
    });
  };

  const pct = (v: number, of: number) => `${v / of * 100}%`;
  return (
    <div ref={layer} data-testid="subtitle-layer" className="pointer-events-none absolute inset-0">
      <LettersOverlay letters={{ width: letters.width, height: letters.height, items: [shaped(item, shape)] }} />
      <div
        ref={handle}
        data-testid="subtitle-handle"
        role="group"
        aria-label="English beside the sound effect"
        title="Drag to move"
        className="pointer-events-auto absolute cursor-move touch-none border-2 border-dashed border-emerald-400 bg-emerald-400/10"
        style={{
          left: pct(shape.c.x - w / 2, size.w), top: pct(shape.c.y - h / 2, size.h),
          width: pct(w, size.w), height: pct(h, size.h),
          transform: shape.rotation ? `rotate(${shape.rotation}deg)` : undefined,
        }}
        onPointerDown={(e) => begin(e, { kind: 'move', grab: toImage(e), from: shape.c })}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => setDrag(null)}
      >
        <span className="absolute -left-0.5 -top-5 whitespace-nowrap rounded-sm bg-emerald-600 px-1 text-[11px] font-semibold leading-4 text-on-primary">
          English{shape.rotation ? ` · ${Math.round(shape.rotation)}°` : ''}
        </span>
        {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
          <span key={corner} data-testid={`subtitle-size-${corner}`} title="Drag to resize"
            className={`absolute h-3 w-3 rounded-sm border border-white bg-emerald-500 ${
              { nw: '-left-1.5 -top-1.5 cursor-nwse-resize', ne: '-right-1.5 -top-1.5 cursor-nesw-resize',
                sw: '-bottom-1.5 -left-1.5 cursor-nesw-resize', se: '-bottom-1.5 -right-1.5 cursor-nwse-resize' }[corner]}`}
            onPointerDown={(e) => begin(e, { kind: 'size', from: Math.hypot(toImage(e).x - shape.c.x, toImage(e).y - shape.c.y), ratio: shape.ratio })} />
        ))}
        <span
          data-testid="subtitle-turn"
          role="slider"
          aria-label="Turn the English"
          aria-valuenow={Math.round(shape.rotation)}
          aria-valuemin={-180}
          aria-valuemax={180}
          title="Drag to turn (Shift snaps to 15°)"
          className="absolute -top-8 left-1/2 h-3.5 w-3.5 -translate-x-1/2 cursor-grab rounded-full border-2 border-white bg-emerald-500"
          onPointerDown={(e) => {
            const p = toImage(e);
            begin(e, { kind: 'turn', offset: shape.rotation - Math.atan2(p.y - shape.c.y, p.x - shape.c.x) * 180 / Math.PI });
          }} />
      </div>
    </div>
  );
};
