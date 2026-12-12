/** Pick the face a box is lettered in, shown with the box's own English: the tone faces, the
 *  bundled library and fonts uploaded here. Bold and italic work with any of them. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bold, Italic, Maximize2, Search, Upload, X } from 'lucide-react';
import { api, messageOf } from '../lib/api';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { DEFAULT_FACE, FONTS_CHANGED, ITALIC_SKEW, cssName, loadFaces, reloadFaces, type Face } from './LetterLayer';
import { Button, Dialog, fieldClass } from './ui';

const TONE_LABEL: Record<string, string> = {
  normal: 'Normal', shout: 'Shout', whisper: 'Whisper', thought: 'Thought', dark: 'Dark', dramatic: 'Dramatic',
};
const CATEGORIES: [string, string][] = [
  ['all', 'All'], ['tones', 'Tones'], ['comic', 'Comic'], ['handwriting', 'Handwriting'], ['display', 'Display'],
  ['horror', 'Horror'], ['fancy', 'Fancy'], ['typewriter', 'Typewriter'], ['uploaded', 'Uploaded'],
];

type Props = {
  text: string;
  face?: string | null;
  bold?: boolean;
  italic?: boolean;
  onPick: (face: string) => void;
  onStyle: (style: { bold?: boolean; italic?: boolean }) => void;
};

const label = (name: string, info: Face) => (info.tone ? TONE_LABEL[info.tone] ?? info.tone : info.uploaded ? 'Uploaded' : info.category);

const FontGrid: React.FC<Props & { faces: Record<string, Face>; columns: string; height: string; onRemove: (name: string) => void }> = (
  { text, face, bold, italic, faces, columns, height, onPick, onRemove },
) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const current = face || DEFAULT_FACE;
  const sample = (text.trim() || 'Sample text').split(/\s+/).slice(0, 4).join(' ');
  const shown = useMemo(() => (Object.entries(faces) as [string, Face][]).filter(([name, info]) =>
    (category === 'all' || info.category === category) && name.toLowerCase().includes(query.trim().toLowerCase())),
  [faces, category, query]);
  const present = new Set((Object.values(faces) as Face[]).map((f) => f.category));

  return (
    <div className="space-y-2">
      <label className="relative block">
        <Search size={13} aria-hidden="true" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input aria-label="Search fonts" className={cn(fieldClass, 'pl-7')} placeholder="Search fonts" value={query}
          onChange={(e) => setQuery(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-1">
        {CATEGORIES.filter(([value]) => value === 'all' || present.has(value)).map(([value, name]) => (
          <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}
            className={cn('rounded-full border px-2 py-0.5 text-[11px]',
              category === value ? 'border-primary bg-primary/20 text-white' : 'border-zinc-700 text-zinc-400 hover:bg-zinc-800')}>
            {name}
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label="Font" className={cn('grid gap-2 overflow-y-auto pr-1', columns, height)}>
        {shown.map(([name, info]) => {
          const picked = name === current;
          return (
            <div key={name} className="relative">
              <button
                type="button" role="radio" aria-checked={picked}
                aria-label={`${name}${info.tone ? ` (${TONE_LABEL[info.tone] ?? info.tone})` : ''}`}
                onClick={() => !picked && onPick(name)}
                className={cn(
                  'flex h-16 w-full flex-col items-center justify-center gap-1 rounded-md border px-1.5 py-1.5 text-center',
                  picked ? 'border-primary bg-primary/15' : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500',
                )}
              >
                <span className="line-clamp-2 text-[15px] leading-tight text-white"
                  style={{ fontFamily: `"${cssName(name)}", sans-serif`, fontWeight: bold ? 'bold' : undefined,
                           transform: italic ? ITALIC_SKEW : undefined }}>
                  {info.uppercase ? sample.toUpperCase() : sample}
                </span>
                <span className="w-full truncate text-[10px] capitalize text-zinc-400" title={name}>{label(name, info)} · {name}</span>
              </button>
              {info.uploaded && (
                <button type="button" aria-label={`Remove ${name}`} title="Remove this uploaded font"
                  onClick={() => onRemove(name)}
                  className="absolute -right-1 -top-1 rounded-full border border-zinc-700 bg-zinc-900 p-0.5 text-zinc-400 hover:text-white">
                  <X size={11} aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
        {shown.length === 0 && <p className="col-span-full py-4 text-center text-xs text-zinc-500">No fonts match.</p>}
      </div>
    </div>
  );
};

export const FontPicker: React.FC<Props> = (props) => {
  const addToast = useStore((s) => s.addToast);
  const [faces, setFaces] = useState<Record<string, Face> | null>(null);
  const [large, setLarge] = useState(false);
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = () => loadFaces().then(setFaces);
    load();
    window.addEventListener(FONTS_CHANGED, load);
    return () => window.removeEventListener(FONTS_CHANGED, load);
  }, []);

  const upload = async (picked: File | undefined) => {
    if (!picked) return;
    setUploading(true);
    try {
      const { name } = await api.uploadFont(picked);
      await reloadFaces();
      props.onPick(name);
      addToast('success', `Added ${name}`, 'Check that its licence lets you use it.');
    } catch (e) {
      addToast('error', 'Could not add that font', messageOf(e));
    } finally {
      setUploading(false);
      if (file.current) file.current.value = '';
    }
  };

  const remove = async (name: string) => {
    try {
      await api.deleteFont(name);
      await reloadFaces();
      addToast('success', `Removed ${name}`, 'Boxes that used it are lettered in the normal font.');
    } catch (e) {
      addToast('error', 'Could not remove that font', messageOf(e));
    }
  };

  const toggles = (
    <div className="flex items-center gap-1">
      <button type="button" aria-label="Bold" aria-pressed={!!props.bold} title="Bold"
        onClick={() => props.onStyle({ bold: !props.bold })}
        className={cn('rounded p-1.5', props.bold ? 'bg-primary text-on-primary' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white')}>
        <Bold size={14} aria-hidden="true" />
      </button>
      <button type="button" aria-label="Italic" aria-pressed={!!props.italic} title="Italic"
        onClick={() => props.onStyle({ italic: !props.italic })}
        className={cn('rounded p-1.5', props.italic ? 'bg-primary text-on-primary' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white')}>
        <Italic size={14} aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <section aria-label="Lettering" className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm text-zinc-300">Lettering</h3>
        <div className="flex items-center gap-1">
          {toggles}
          <button type="button" aria-label="Upload a font" title="Add a .ttf or .otf font" disabled={uploading}
            onClick={() => file.current?.click()} className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-50">
            <Upload size={14} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Show fonts larger" title="Browse fonts in a larger view"
            onClick={() => setLarge(true)} className="rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white">
            <Maximize2 size={14} aria-hidden="true" />
          </button>
        </div>
        <input ref={file} type="file" accept=".ttf,.otf" aria-label="Font file" className="hidden"
          onChange={(e) => upload(e.target.files?.[0])} />
      </div>
      {!faces ? <p className="text-xs text-zinc-500">Loading fonts…</p> : (
        <FontGrid {...props} faces={faces} columns="grid-cols-3" height="max-h-80" onRemove={remove} />
      )}
      {large && faces && (
        <Dialog title="Fonts" onClose={() => setLarge(false)} className="max-w-5xl">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm text-zinc-400">{Object.keys(faces).length} fonts. Your choice applies to the selected box.</p>
            <div className="flex items-center gap-2">
              {toggles}
              <Button variant="secondary" onClick={() => file.current?.click()} disabled={uploading}>
                <Upload size={14} aria-hidden="true" />Upload font
              </Button>
            </div>
          </div>
          <FontGrid {...props} faces={faces} columns="grid-cols-6" height="max-h-[60vh]" onRemove={remove} />
        </Dialog>
      )}
    </section>
  );
};
