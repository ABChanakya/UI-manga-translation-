/** The English lettered live over the page's art: it follows a box as it moves and changes as the text does. */
import React, { useEffect, useRef, useState } from 'react';
import { api, type LetteringFace, type PageLetters, type PlacedLettering } from '../lib/api';
import { LettersOverlay } from './LettersOverlay';
import type { Box } from '../types';

export type Face = LetteringFace;
export type Letter = {
  id: string; box: Box; text: string; face?: string | null; fontSize?: number | null; rotation?: number;
  bold?: boolean; italic?: boolean; color?: string | null; strokeColor?: string | null; strokeWidth?: number | null;
};

export const DEFAULT_FACE = 'Bangers';
const LINE_HEIGHT = 1.15;
const MIN_SIZE = 8;
export const cssName = (face: string) => `yomu ${face}`;

let facesLoading: Promise<Record<string, Face>> | null = null;
const registered = new Map<string, FontFace>();

/** Every face, registered once. A font downloads only when something uses it (a box's
 *  lettering, or its tile in the picker), so a large library costs nothing until it's seen. */
export function loadFaces(): Promise<Record<string, Face>> {
  facesLoading ??= api.getLetteringFaces().then(({ faces }) => {
    for (const [name, face] of Object.entries(faces)) {
      if (registered.has(name)) continue;
      const font = new FontFace(cssName(name), `url(${face.url})`);
      document.fonts.add(font);
      registered.set(name, font);
    }
    return faces;
  }).catch((): Record<string, Face> => {
    facesLoading = null;        // try again next time rather than keep the failure
    return {};
  });
  return facesLoading;
}

/** After fonts are added or removed. */
export function reloadFaces(): Promise<Record<string, Face>> {
  facesLoading = null;
  return loadFaces().then((faces) => { window.dispatchEvent(new Event(FONTS_CHANGED)); return faces; });
}

export const FONTS_CHANGED = 'yomu-fonts-changed';
// Italic for any face: the same slant the server gives the finished page (src/api/bubbles.py).
export const ITALIC_SKEW = 'skewX(-11.9deg)';

/** True once this face's font file has really loaded in this browser. Until then (or if it never
 *  does) the browser draws its own default font, which is wider than most lettering faces. */
export const faceLoaded = (name: string) => registered.get(name)?.status === 'loaded';

/** Wait for these faces' fonts, so text in them can be measured. */
export async function fontsReady(names: string[]): Promise<void> {
  await Promise.all(names.map((n) => registered.get(n)?.load().catch(() => undefined)));
}

const measure = document.createElement('canvas').getContext('2d');

function wrap(text: string, width: number): string[] {
  // Line breaks typed by hand stay; each of those lines still wraps if it is too wide (as on the server).
  if (text.trim().includes('\n')) return text.split('\n').filter((part) => part.trim()).flatMap((part) => wrap(part, width));
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && measure!.measureText(`${last} ${word}`).width <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The server's rules (src/api/bubbles.py _render_bubble_text), so the preview matches the finished page. */
function fit(letter: Letter, face: Face | undefined, family: string): { lines: string[]; size: number } {
  const w = letter.box.x2 - letter.box.x1;
  const h = letter.box.y2 - letter.box.y1;
  const availW = Math.max(1, w - 2 * Math.max(6, Math.floor(w / 10)));
  const availH = Math.max(1, h - 2 * Math.max(6, Math.floor(h / 10)));
  const scale = face?.size_scale ?? 1;
  const text = face?.uppercase ? letter.text.toUpperCase() : letter.text;
  const weight = letter.bold ? 'bold ' : '';
  const at = (size: number) => { measure!.font = `${weight}${size}px ${family}`; return wrap(text, availW); };

  let size = letter.fontSize || Math.floor(Math.max(28, Math.min(72, Math.floor(h / 3))) * Math.max(1, scale));
  let lines = at(size);
  if (!letter.fontSize) {
    for (; size > MIN_SIZE; size -= 2) {
      lines = at(size);
      const widest = Math.max(0, ...lines.map((l) => measure!.measureText(l).width));
      if (widest <= availW && lines.length * size * LINE_HEIGHT <= availH) break;
    }
    if (scale < 1 && size > MIN_SIZE) { size = Math.max(MIN_SIZE, Math.floor(size * scale)); lines = at(size); }
  }
  return { lines, size };
}

export const LetterLayer: React.FC<{
  letters: Letter[];
  size: { w: number; h: number };      // the image's real pixel size
  pageId?: number;                     // with it, lines follow the balloon's outline as on the finished page
  version?: number;                    // changes when the page was rebuilt
  soundEffects?: string[];             // ids of sound effects the page letters (subtitle or replaced)
  skipSubtitleOf?: string | null;      // a subtitle something else is drawing (the one being moved)
}> = ({ letters, size, pageId, version, soundEffects = [], skipSubtitleOf = null }) => {
  // The server's own line places (inside the balloon's real outline). A box that was moved or
  // retyped since falls back to the rectangle fit below until the page is rebuilt.
  const [placed, setPlaced] = useState<Record<string, PlacedLettering>>({});
  useEffect(() => {
    if (!pageId) { setPlaced({}); return; }
    let current = true;
    api.getPageLettering(pageId).then((r) => { if (current) setPlaced(r.bubbles); }).catch(() => { if (current) setPlaced({}); });
    return () => { current = false; };
  }, [pageId, version]);
  // What the page letters that this layer doesn't follow live: sound effects (a subtitle beside
  // them, or English in their place), drawn where the rebuilt page has them.
  const [serverOnly, setServerOnly] = useState<PageLetters | null>(null);
  useEffect(() => {
    if (!pageId) { setServerOnly(null); return; }
    let current = true;
    api.getPageLetters(pageId).then((r) => { if (current) setServerOnly(r); }).catch(() => { if (current) setServerOnly(null); });
    return () => { current = false; };
  }, [pageId, version]);
  const effects = new Set(soundEffects);
  const layer = useRef<HTMLDivElement>(null);
  const [faces, setFaces] = useState<Record<string, Face> | null>(null);
  const [shown, setShown] = useState(1);    // displayed width ÷ image width
  const [, setFontsLoaded] = useState(0);   // measured again once a box's font has arrived

  useEffect(() => {
    const load = () => loadFaces().then(setFaces);
    load();
    window.addEventListener(FONTS_CHANGED, load);
    return () => window.removeEventListener(FONTS_CHANGED, load);
  }, []);
  const used = [...new Set(letters.map((l) => (l.face && faces?.[l.face] ? l.face : DEFAULT_FACE)))].sort().join('|');
  useEffect(() => {
    if (faces) fontsReady(used.split('|')).then(() => setFontsLoaded((n) => n + 1));
  }, [faces, used]);
  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setShown(el.clientWidth / size.w));
    observer.observe(el);
    return () => observer.disconnect();
  }, [size.w]);

  if (!measure) return null;
  return (
    <div ref={layer} data-testid="letter-layer" className="pointer-events-none absolute inset-0 overflow-hidden">
      {serverOnly && <LettersOverlay letters={serverOnly} only={(item) => effects.has(String(item.id)) && !(item.kind === 'subtitle' && String(item.id) === skipSubtitleOf)} />}
      {faces && letters.filter((l) => l.text.trim()).map((letter) => {
        const name = letter.face && faces[letter.face] ? letter.face : DEFAULT_FACE;
        const family = `"${cssName(name)}", sans-serif`;
        const { lines, size: px } = fit(letter, faces[name], family);
        const b = letter.box;
        const at = placed[letter.id];
        // The outline is drawn outside the letters on the page; in the browser it straddles their edge, so twice as wide.
        const outline = letter.strokeWidth ?? 1;
        const stroke = outline > 0 ? `${Math.max(1, 2 * outline * shown)}px ${letter.strokeColor || '#fff'}` : undefined;
        const style: React.CSSProperties = {
          fontFamily: family, lineHeight: 1, color: letter.color || '#000', whiteSpace: 'pre',
          WebkitTextStroke: stroke, paintOrder: 'stroke fill',
          fontWeight: letter.bold ? 'bold' : undefined,
        };
        // The server's lines were measured in the real face: use them only when the browser has that
        // face too. Otherwise (still loading, or it failed, as seen in Safari) fit the text here, measured
        // in whatever font the browser really shows, so it never runs out of the balloon.
        if (at && faceLoaded(name) && !letter.rotation && at.text === letter.text.trim() && (at.face ?? null) === (letter.face ?? null)
          && (at.font_size ?? null) === (letter.fontSize ?? null) && at.bold === !!letter.bold
          && at.box[0] === b.x1 && at.box[1] === b.y1 && at.box[2] === b.x2 && at.box[3] === b.y2) {
          return (
            <div key={letter.id} data-testid="letter" data-shaped="true" className="absolute inset-0"
              style={{ transform: letter.italic ? ITALIC_SKEW : undefined, transformOrigin: `${(b.x1 + b.x2) / 2 / size.w * 100}% ${(b.y1 + b.y2) / 2 / size.h * 100}%` }}>
              {at.lines.map((line, i) => (
                <span key={i} className="absolute"
                  style={{ ...style, left: `${line.x / size.w * 100}%`, top: `${line.y / size.h * 100}%`,
                    fontSize: at.size * shown, transform: 'translate(-50%, -50%)' }}>
                  {line.text}
                </span>
              ))}
            </div>
          );
        }
        return (
          <div
            key={letter.id}
            data-testid="letter"
            className="absolute flex flex-col items-center justify-center text-center"
            style={{
              left: `${b.x1 / size.w * 100}%`, top: `${b.y1 / size.h * 100}%`,
              width: `${(b.x2 - b.x1) / size.w * 100}%`, height: `${(b.y2 - b.y1) / size.h * 100}%`,
              fontFamily: family, fontSize: px * shown, lineHeight: LINE_HEIGHT, color: letter.color || '#000',
              WebkitTextStroke: stroke, paintOrder: 'stroke fill', whiteSpace: 'pre',
              transform: [letter.rotation ? `rotate(${letter.rotation}deg)` : '', letter.italic ? ITALIC_SKEW : '']
                .join(' ').trim() || undefined,
              fontWeight: letter.bold ? 'bold' : undefined,
            }}
          >
            {lines.map((line, i) => <span key={i}>{line}</span>)}
          </div>
        );
      })}
    </div>
  );
};
