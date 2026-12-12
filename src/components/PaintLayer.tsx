/** Retouching by hand over the cleaned page: brush, colour picker, clone stamp, heal, restore, levels.
 *  Everything painted is one transparent layer per page (src/api/retouch.py); the scan is never touched. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, History, Loader2, Paintbrush, Pipette, Redo2, SlidersHorizontal, Sparkles, Stamp, Undo2, X } from 'lucide-react';
import { api, messageOf } from '../lib/api';
import { cn } from '../lib/utils';

type Tool = 'brush' | 'pick' | 'clone' | 'heal' | 'restore' | 'unpaint';
type Point = { x: number; y: number };

const TOOLS: { id: Tool; label: string; hint: string; icon: React.ElementType; key: string }[] = [
  { id: 'brush', label: 'Brush', hint: 'Paint with the picked colour (B)', icon: Paintbrush, key: 'b' },
  { id: 'pick', label: 'Pick colour', hint: 'Click the page to pick up its colour (I). Alt+click does the same while brushing.', icon: Pipette, key: 'i' },
  { id: 'clone', label: 'Clone stamp', hint: 'Alt+click where to copy from, then paint: for screentone and hatching (S)', icon: Stamp, key: 's' },
  { id: 'heal', label: 'Heal here', hint: 'Paint over a flaw; the eraser refills just that (H)', icon: Sparkles, key: 'h' },
  { id: 'restore', label: 'Restore', hint: 'Paint the original scan back where too much was removed (R)', icon: History, key: 'r' },
  { id: 'unpaint', label: 'Remove paint', hint: 'Take your own retouching off again (X)', icon: Eraser, key: 'x' },
];
const MAX_UNDO = 12;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image'));
    img.src = url;
  });
}

function canvasOf(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

const toBlob = (c: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) =>
  c.toBlob((b) => (b ? resolve(b) : reject(new Error('could not encode the layer'))), 'image/png'));

export const PaintLayer: React.FC<{
  pageId: number;
  size: { w: number; h: number };      // the image's real pixel size
  version: number;                     // changes when the page was rebuilt
  onSaved: () => void;                 // the layer changed on the server: rebuild the page
  onError: (message: string) => void;
  onClose: () => void;
}> = ({ pageId, size, version, onSaved, onError, onClose }) => {
  const canvas = useRef<HTMLCanvasElement>(null);     // the painted layer
  const overlay = useRef<HTMLCanvasElement>(null);    // the heal stroke and the brush ring
  const art = useRef<HTMLCanvasElement | null>(null);       // the cleaned page as last built (has the saved layer on it)
  const original = useRef<HTMLCanvasElement | null>(null);  // the scan
  const [tool, setTool] = useState<Tool>('brush');
  const [colour, setColour] = useState('#ffffff');
  const [brush, setBrush] = useState(24);
  const [levels, setLevels] = useState({ black: 0, white: 255 });
  const [showLevels, setShowLevels] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [source, setSource] = useState<Point | null>(null);       // where the clone stamp copies from
  const [counts, setCounts] = useState({ undo: 0, redo: 0 });
  const past = useRef<ImageData[]>([]);
  const future = useRef<ImageData[]>([]);
  const stroke = useRef<{ last: Point; offset: Point; snapshot: HTMLCanvasElement | null } | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const dirty = useRef(false);

  const ctx = () => canvas.current!.getContext('2d', { willReadFrequently: true })!;

  // The layer as saved, and the two pages the tools copy from.
  useEffect(() => {
    let current = true;
    setReady(false);
    (async () => {
      try {
        const [layer, artImg, scan] = await Promise.all([
          api.getRetouch(pageId),
          loadImage(`${api.imageUrl(pageId, 'art')}?v=${version}&paint=1`),
          loadImage(`${api.imageUrl(pageId, 'original')}?paint=1`),
        ]);
        if (!current || !canvas.current) return;
        if (!dirty.current) {                       // never drop strokes still waiting to be saved
          const c = ctx();
          c.clearRect(0, 0, size.w, size.h);
          if (layer) c.drawImage(await createImageBitmap(layer), 0, 0);      // no blob: URL, the page's CSP forbids them
        }
        art.current = canvasOf(size.w, size.h);
        art.current.getContext('2d')!.drawImage(artImg, 0, 0, size.w, size.h);
        original.current = canvasOf(size.w, size.h);
        original.current.getContext('2d')!.drawImage(scan, 0, 0, size.w, size.h);
        setReady(true);
      } catch (e) {
        if (current) onError(messageOf(e));
      }
    })();
    return () => { current = false; };
  }, [pageId, version, size.w, size.h]);    // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { past.current = []; future.current = []; dirty.current = false; setCounts({ undo: 0, redo: 0 }); setSource(null); }, [pageId]);
  // Levels are read once per page: a rebuild landing mid-drag must not move the sliders back.
  useEffect(() => { api.getLevels(pageId).then(setLevels).catch(() => undefined); }, [pageId]);

  const save = useCallback(async () => {
    if (!canvas.current || !dirty.current) return;
    dirty.current = false;
    try {
      await api.putRetouch(pageId, await toBlob(canvas.current));
      onSaved();
    } catch (e) {
      dirty.current = true;
      onError(messageOf(e));
    }
  }, [pageId, onSaved, onError]);

  const saveSoon = useCallback(() => {
    dirty.current = true;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(save, 900);
  }, [save]);
  // Leaving the tool or the page: whatever is unsaved goes out now.
  useEffect(() => () => { window.clearTimeout(saveTimer.current); save(); }, [save]);

  const remember = () => {
    past.current.push(ctx().getImageData(0, 0, size.w, size.h));
    if (past.current.length > MAX_UNDO) past.current.shift();
    future.current = [];
    setCounts({ undo: past.current.length, redo: 0 });
  };
  const travel = (from: React.MutableRefObject<ImageData[]>, to: React.MutableRefObject<ImageData[]>) => {
    const state = from.current.pop();
    if (!state) return;
    to.current.push(ctx().getImageData(0, 0, size.w, size.h));
    ctx().putImageData(state, 0, 0);
    setCounts({ undo: past.current.length, redo: future.current.length });
    saveSoon();
  };
  const undo = () => travel(past, future);
  const redo = () => travel(future, past);

  /** The page as the person sees it now: the built art with the unsaved strokes on top. */
  const merged = (): HTMLCanvasElement => {
    const c = canvasOf(size.w, size.h);
    const g = c.getContext('2d', { willReadFrequently: true })!;
    if (art.current) g.drawImage(art.current, 0, 0);
    g.drawImage(canvas.current!, 0, 0);
    return c;
  };

  const at = (e: React.PointerEvent): Point => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) * size.w / r.width, y: (e.clientY - r.top) * size.h / r.height };
  };

  const pickColour = (p: Point) => {
    const [r, g, b] = merged().getContext('2d')!.getImageData(Math.round(p.x), Math.round(p.y), 1, 1).data;
    setColour(`#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`);
  };

  /** One dab of the current tool at p. */
  const dab = (p: Point) => {
    const s = stroke.current!;
    const radius = brush / 2;
    if (tool === 'heal') {
      const g = overlay.current!.getContext('2d')!;
      g.fillStyle = 'rgba(232, 40, 60, 0.45)';
      g.beginPath(); g.arc(p.x, p.y, radius, 0, Math.PI * 2); g.fill();
      return;
    }
    const g = ctx();
    g.save();
    g.beginPath(); g.arc(p.x, p.y, radius, 0, Math.PI * 2);
    if (tool === 'brush') { g.fillStyle = colour; g.fill(); }
    else if (tool === 'unpaint') { g.globalCompositeOperation = 'destination-out'; g.fill(); }
    else {
      g.clip();
      if (tool === 'restore' && original.current) g.drawImage(original.current, 0, 0);
      if (tool === 'clone' && s.snapshot) g.drawImage(s.snapshot, s.offset.x, s.offset.y);
    }
    g.restore();
  };

  const line = (a: Point, b: Point) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, brush / 4)));
    for (let i = 1; i <= steps; i += 1) dab({ x: a.x + (b.x - a.x) * i / steps, y: a.y + (b.y - a.y) * i / steps });
  };

  const down = (e: React.PointerEvent) => {
    if (!ready || busy || e.button !== 0) return;
    const p = at(e);
    if (tool === 'pick' || (e.altKey && tool === 'brush')) { pickColour(p); if (tool === 'pick') setTool('brush'); return; }
    if (tool === 'clone' && (e.altKey || !source)) { setSource(p); return; }
    e.currentTarget.setPointerCapture(e.pointerId);
    if (tool !== 'heal') remember();
    stroke.current = {
      last: p,
      // The stamp copies from the page as it was when the stroke began, moved by where it began.
      offset: source ? { x: p.x - source.x, y: p.y - source.y } : { x: 0, y: 0 },
      snapshot: tool === 'clone' ? merged() : null,
    };
    dab(p);
  };
  const move = (e: React.PointerEvent) => {
    const p = at(e);
    ring(p);
    if (!stroke.current) return;
    line(stroke.current.last, p);
    stroke.current.last = p;
  };
  const up = async () => {
    if (!stroke.current) return;
    stroke.current = null;
    if (tool !== 'heal') { saveSoon(); return; }
    // Heal: the painted area goes to the eraser; its fill comes back in the layer.
    const mask = canvasOf(size.w, size.h);
    const g = mask.getContext('2d')!;
    g.drawImage(overlay.current!, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff';
    g.fillRect(0, 0, size.w, size.h);
    setBusy(true);
    try {
      window.clearTimeout(saveTimer.current);
      await save();                                  // the eraser must see the strokes made so far
      remember();
      await api.healArea(pageId, await toBlob(mask));
      const layer = await api.getRetouch(pageId);
      if (layer) { const img = await createImageBitmap(layer); ctx().clearRect(0, 0, size.w, size.h); ctx().drawImage(img, 0, 0); }
      onSaved();
    } catch (e) {
      onError(messageOf(e));
    } finally {
      overlay.current?.getContext('2d')!.clearRect(0, 0, size.w, size.h);
      setBusy(false);
    }
  };

  // The brush's outline follows the pointer (drawn on the overlay, under any heal stroke in progress).
  const ringAt = useRef<HTMLDivElement>(null);
  const ring = (p: Point | null) => {
    const el = ringAt.current;
    if (!el || !canvas.current) return;
    if (!p) { el.style.display = 'none'; return; }
    const scale = canvas.current.getBoundingClientRect().width / size.w;
    el.style.display = 'block';
    el.style.width = el.style.height = `${brush * scale}px`;
    el.style.left = `${p.x * scale}px`;
    el.style.top = `${p.y * scale}px`;
  };

  const changeLevels = (next: { black: number; white: number }) => {
    setLevels(next);
    window.clearTimeout(levelTimer.current);
    levelTimer.current = window.setTimeout(async () => {
      try { await api.putLevels(pageId, next); onSaved(); } catch (e) { onError(messageOf(e)); }
    }, 500);
  };
  const levelTimer = useRef<number | undefined>(undefined);

  // The editor's own shortcuts stand back while painting.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    // Sliders and the colour well are not typing: shortcuts keep working from them.
    if (e.target instanceof HTMLTextAreaElement || (e.target instanceof HTMLInputElement && !['range', 'color'].includes(e.target.type))) return;
    const mod = e.ctrlKey || e.metaKey;
    const handled = () => { e.preventDefault(); e.stopPropagation(); };
    if (mod && (e.key === 'z' || e.key === 'Z')) { handled(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && e.key === 'y') { handled(); redo(); return; }
    if (mod || e.altKey) return;
    if (e.key === 'Escape') { handled(); onClose(); return; }
    if (e.key === '[') { handled(); setBrush((b) => Math.max(2, Math.round(b * 0.8))); return; }
    if (e.key === ']') { handled(); setBrush((b) => Math.min(300, Math.round(b * 1.25) + 1)); return; }
    const hit = TOOLS.find((t) => t.key === e.key.toLowerCase());
    if (hit) { handled(); setTool(hit.id); return; }
    if (['d', 'e', 'c', 'o', 'Delete', 'Backspace'].includes(e.key)) handled();     // box tools are off while painting
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keys.current(e);
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, []);

  return (
    <>
      <canvas ref={canvas} width={size.w} height={size.h} data-testid="paint-layer" data-ready={ready}
        className="absolute inset-0 h-full w-full touch-none"
        style={{ cursor: tool === 'pick' ? 'crosshair' : 'none', opacity: ready ? 1 : 0.5 }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => ring(null)} />
      <canvas ref={overlay} width={size.w} height={size.h} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      <div ref={ringAt} aria-hidden="true" className="pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 rounded-full border border-white mix-blend-difference" />
      {tool === 'clone' && source && (
        <div aria-hidden="true" className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-white/60"
          style={{ left: `${source.x / size.w * 100}%`, top: `${source.y / size.h * 100}%` }} />
      )}

      <div role="toolbar" aria-label="Retouch" data-testid="paint-bar"
        className="fixed bottom-4 left-4 z-30 flex max-w-[min(34rem,calc(100vw-30rem))] flex-wrap items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900/95 px-2 py-1.5 text-sm shadow-xl">
        {TOOLS.map(({ id, label, hint, icon: Icon }) => (
          <button key={id} type="button" aria-label={label} aria-pressed={tool === id} title={hint} onClick={() => setTool(id)}
            className={cn('rounded-md p-2', tool === id ? 'bg-primary text-on-primary' : 'text-zinc-300 hover:bg-zinc-800')}>
            <Icon size={16} aria-hidden="true" />
          </button>
        ))}
        <span className="mx-1 h-6 w-px bg-zinc-700" aria-hidden="true" />
        <label className="flex items-center gap-1.5 text-xs text-zinc-400" title="Brush colour">
          <span className="sr-only">Brush colour</span>
          <input type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-7 w-8 cursor-pointer rounded border border-zinc-700 bg-transparent" />
        </label>
        <label className="flex items-center gap-1.5 text-xs text-zinc-400" title="Brush size ([ and ])">
          Size
          <input type="range" min={2} max={300} value={brush} onChange={(e) => setBrush(Number(e.target.value))} className="w-24" aria-label="Brush size" />
          <span className="w-7 tabular-nums text-zinc-300">{brush}</span>
        </label>
        <span className="mx-1 h-6 w-px bg-zinc-700" aria-hidden="true" />
        <button type="button" aria-label="Undo paint" title="Undo the last stroke (Ctrl+Z)" disabled={!counts.undo || busy} onClick={undo}
          className="rounded-md p-2 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"><Undo2 size={16} aria-hidden="true" /></button>
        <button type="button" aria-label="Redo paint" title="Redo (Ctrl+Shift+Z)" disabled={!counts.redo || busy} onClick={redo}
          className="rounded-md p-2 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40"><Redo2 size={16} aria-hidden="true" /></button>
        <button type="button" aria-label="Levels" aria-pressed={showLevels} title="Levels: make the paper white and the lines black" onClick={() => setShowLevels((v) => !v)}
          className={cn('rounded-md p-2', showLevels ? 'bg-zinc-700 text-white' : 'text-zinc-300 hover:bg-zinc-800')}><SlidersHorizontal size={16} aria-hidden="true" /></button>
        {busy && <Loader2 size={16} className="animate-spin text-zinc-300" aria-label="Healing" />}
        <button type="button" aria-label="Close retouch" title="Back to the boxes (Esc)" onClick={onClose}
          className="rounded-md p-2 text-zinc-300 hover:bg-zinc-800"><X size={16} aria-hidden="true" /></button>
        {showLevels && (
          <div className="flex w-full items-center gap-3 border-t border-zinc-800 px-1 pt-1.5 text-xs text-zinc-400">
            <label className="flex items-center gap-1.5">Black
              <input type="range" min={0} max={120} value={levels.black} aria-label="Black point"
                onChange={(e) => changeLevels({ ...levels, black: Number(e.target.value) })} className="w-24" />
              <span className="w-7 tabular-nums text-zinc-300">{levels.black}</span>
            </label>
            <label className="flex items-center gap-1.5">White
              <input type="range" min={135} max={255} value={levels.white} aria-label="White point"
                onChange={(e) => changeLevels({ ...levels, white: Number(e.target.value) })} className="w-24" />
              <span className="w-7 tabular-nums text-zinc-300">{levels.white}</span>
            </label>
            <button type="button" className="rounded px-2 py-1 text-zinc-300 hover:bg-zinc-800" onClick={() => changeLevels({ black: 0, white: 255 })}>Reset</button>
          </div>
        )}
        <p className="w-full px-1 text-[11px] text-zinc-500">
          {tool === 'clone' ? (source ? 'Paint to copy from the marked spot. Alt+click sets a new spot.' : 'Alt+click (or click) where to copy from.') : TOOLS.find((t) => t.id === tool)!.hint}
        </p>
      </div>
    </>
  );
};
