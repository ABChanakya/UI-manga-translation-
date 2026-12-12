/** A page's English drawn as real text over its art (src/api/bubbles.page_letters): the same
 *  lines, sizes and colours as the finished page image, but sharp at any zoom, and selectable. */
import React, { useEffect, useState } from 'react';
import type { LetterItem, PageLetters } from '../lib/api';

const ready = new Map<string, Promise<unknown>>();
// Italic for any face: the same slant the server gives the page (src/api/bubbles.py, 0.21).
const SLANT = -11.9;

/** The built-in lettering fonts, served to anyone (src/api/public.py public_font). */
export const familyFor = (file: string) => `utsushi-${file.replace(/[^A-Za-z0-9_-]/g, '_')}`;

function loadFont(file: string): Promise<unknown> {
  let p = ready.get(file);
  if (!p) {
    const face = new FontFace(familyFor(file), `url(/api/public/fonts/${encodeURIComponent(file)})`);
    document.fonts.add(face);
    p = face.load().catch(() => undefined);     // a missing font still shows the text, in a fallback face
    ready.set(file, p);
  }
  return p;
}

/** Wait for the fonts a page's English uses. */
export const fontsFor = (letters: PageLetters) => Promise.all([...new Set(letters.items.map((i) => i.font_file))].map(loadFont));

const Item: React.FC<{ item: LetterItem }> = ({ item }) => {
  const [cx, cy] = item.centre;
  const transform = [
    item.rotation ? `rotate(${item.rotation} ${cx} ${cy})` : '',
    item.italic ? `translate(0 ${cy}) skewX(${SLANT}) translate(0 ${-cy})` : '',
  ].join(' ').trim() || undefined;
  const common = { fontFamily: `"${familyFor(item.font_file)}", sans-serif`, fontSize: item.size, dominantBaseline: 'central' as const };
  // Each line is drawn exactly as wide as the server measured it in the real face, so it stays inside
  // its balloon even when this browser falls back to another font (seen in Safari).
  const fitted = (w?: number) => (w ? { textLength: w, lengthAdjust: 'spacingAndGlyphs' as const } : {});
  return (
    <g transform={transform} data-testid="crisp-item">
      {item.lines.map((line, i) => (
        <React.Fragment key={i}>
          <text x={line.x} y={line.y} textAnchor={line.anchor} style={common} fill={item.fill} {...fitted(line.w)}
            {...(item.stroke_width > 0 && { stroke: item.stroke, strokeWidth: 2 * item.stroke_width, strokeLinejoin: 'round' as const, paintOrder: 'stroke' })}>
            {line.text}
          </text>
          {item.bold && (
            <text x={line.x} y={line.y} textAnchor={line.anchor} style={common} fill={item.fill} aria-hidden="true" {...fitted(line.w)}
              stroke={item.fill} strokeWidth={2 * Math.max(1, Math.floor(item.size / 22))} strokeLinejoin="round">{line.text}</text>
          )}
        </React.Fragment>
      ))}
    </g>
  );
};

export const LettersOverlay: React.FC<{ letters: PageLetters; only?: (item: LetterItem) => boolean; className?: string }> = ({ letters, only, className }) => {
  const items = only ? letters.items.filter(only) : letters.items;
  const files = [...new Set(items.map((i) => i.font_file))].sort().join('|');
  const [fontsIn, setFontsIn] = useState(false);
  useEffect(() => {
    let live = true;
    setFontsIn(false);
    Promise.all(files ? files.split('|').map(loadFont) : []).then(() => live && setFontsIn(true));
    return () => { live = false; };
  }, [files]);
  if (!items.length) return null;
  return (
    <svg viewBox={`0 0 ${letters.width} ${letters.height}`} preserveAspectRatio="none"
      className={className ?? 'pointer-events-none absolute inset-0 h-full w-full'}
      style={{ visibility: fontsIn ? 'visible' : 'hidden' }} data-testid="crisp-letters">
      {items.map((item) => <Item key={`${item.kind}-${item.id}`} item={item} />)}
    </svg>
  );
};
