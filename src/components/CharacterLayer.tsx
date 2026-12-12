/** The characters the index found on a page; click one to say who it is, and the whole
 *  series is matched to that. Research use only (docs/LICENSING_TODO.md). */
import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { api, messageOf, type AppearanceRaw, type CharacterProfileRaw } from '../lib/api';
import { useStore } from '../lib/store';
import { cn } from '../lib/utils';
import { Button, Dialog, fieldClass } from './ui';

const NameDialog: React.FC<{
  appearance: AppearanceRaw; series: string; onClose: () => void; onNamed: () => void;
}> = ({ appearance, series, onClose, onNamed }) => {
  const addToast = useStore((s) => s.addToast);
  const [characters, setCharacters] = useState<CharacterProfileRaw[]>([]);
  const [pick, setPick] = useState<string>(appearance.character_id ? String(appearance.character_id) : '');
  const [newName, setNewName] = useState('');
  const [japanese, setJapanese] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.listCharacters(series).then(setCharacters).catch(() => setCharacters([])); }, [series]);

  const notACharacter = async () => {
    setSaving(true);
    try {
      await api.dismissAppearance(appearance.id);
      addToast('success', 'Removed', 'It won\'t be found again on this page.');
      onNamed();
      onClose();
    } catch (err) {
      addToast('error', 'Could not remove it', messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteName = async () => {
    const gone = characters.find((c) => String(c.id) === pick);
    if (!gone) return;
    setSaving(true);
    try {
      await api.deleteCharacter(gone.id);
      setCharacters((list) => list.filter((c) => c.id !== gone.id));
      setPick('');
      addToast('success', `Deleted ${gone.name}`, 'Gone from the series, its translations and every page, and not added back.');
      onNamed();
    } catch (err) {
      addToast('error', 'Could not delete the name', messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  const save = async (body: { character_id?: number | null; new_name?: string; japanese?: string }) => {
    setSaving(true);
    try {
      const out = await api.nameAppearance(appearance.id, body);
      addToast('success', out.character_id === null ? 'Unnamed' : 'Named',
               out.character_id === null ? 'This drawing no longer names anyone.' : `Found in ${out.named_appearances} places across the series.`);
      onNamed();
      onClose();
    } catch (err) {
      addToast('error', 'Could not name this character', messageOf(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog title="Who is this?" onClose={onClose}>
      <form className="space-y-3 text-sm text-zinc-300" onSubmit={(e) => {
        e.preventDefault();
        save(newName.trim() ? { new_name: newName.trim(), japanese: japanese.trim() || undefined } : { character_id: pick ? Number(pick) : null });
      }}>
        <img src={appearance.crop_url} alt="The drawing to name" className="mx-auto max-h-48 rounded border border-zinc-700" />
        <label className="block">A character of this series
          <div className="flex gap-2">
            <select className={fieldClass} value={pick} onChange={(e) => { setPick(e.target.value); setNewName(''); }}>
              <option value="">Nobody yet</option>
              {characters.map((c) => <option key={c.id} value={c.id}>{c.name}{c.japanese ? ` (${c.japanese})` : ''}</option>)}
            </select>
            {pick && (
              <Button variant="ghost" className="mt-1 shrink-0" disabled={saving} onClick={deleteName}
                aria-label="Delete this name from the series" title="Not a real name: delete it from the series">
                <Trash2 size={14} aria-hidden="true" />
              </Button>
            )}
          </div>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">…or a new one
            <input className={fieldClass} placeholder="Name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          </label>
          <label className="block">Japanese name
            <input className={fieldClass} placeholder="Optional" value={japanese} onChange={(e) => setJapanese(e.target.value)} />
          </label>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="danger" className="mr-auto" disabled={saving} onClick={notACharacter}
            title="A horn, a statue, a background shape: remove it and never find it again">Not a character</Button>
          {appearance.character_id !== null && (
            <Button variant="secondary" disabled={saving} onClick={() => save({ character_id: null })}>Clear name</Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>{newName.trim() ? 'Add and name' : 'Save'}</Button>
        </div>
      </form>
    </Dialog>
  );
};

export const CharacterLayer: React.FC<{ pageId: number; size: { w: number; h: number }; series: string }> = ({ pageId, size, series }) => {
  const addToast = useStore((s) => s.addToast);
  const [found, setFound] = useState<AppearanceRaw[] | null>(null);
  const [naming, setNaming] = useState<AppearanceRaw | null>(null);

  const load = () => api.pageAppearances(pageId).then(setFound)
    .catch((e) => { setFound([]); addToast('error', 'Could not load the characters', messageOf(e)); });
  const remove = async (a: AppearanceRaw) => {
    try {
      await api.dismissAppearance(a.id);
      setFound((list) => (list ?? []).filter((x) => x.id !== a.id));
    } catch (err) {
      addToast('error', 'Could not remove it', messageOf(err));
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps -- reload per page only
  useEffect(() => { setFound(null); load(); }, [pageId]);

  return (
    <div data-testid="character-layer" className="absolute inset-0">
      {found && found.length === 0 && (
        <p className="absolute left-2 top-2 rounded bg-black/70 px-2 py-1 text-xs text-zinc-200">
          No characters indexed on this page yet. The index runs after translation, or from Characters → Index all chapters.
        </p>
      )}
      {found?.map((a) => (
        <div key={a.id} className="group absolute" style={{
          left: `${a.x1 / size.w * 100}%`, top: `${a.y1 / size.h * 100}%`,
          width: `${(a.x2 - a.x1) / size.w * 100}%`, height: `${(a.y2 - a.y1) / size.h * 100}%`,
        }}>
          <button
            type="button" aria-label={a.name ? `Character: ${a.name}` : 'Unnamed character'}
            onClick={() => setNaming(a)}
            className={cn('absolute inset-0 border-2 border-dashed', a.name ? 'border-violet-400 hover:bg-violet-400/15' : 'border-zinc-300/80 hover:bg-white/10')}
          >
            <span className={cn('absolute -left-0.5 -top-5 whitespace-nowrap rounded-sm px-1 text-[11px] font-semibold leading-4 text-white',
                                a.name ? 'bg-violet-600' : 'bg-zinc-600')}>
              {a.name ?? '?'}{a.is_reference && ' ★'}
            </span>
          </button>
          <button
            type="button" aria-label={`Not a character${a.name ? ` (${a.name})` : ''}`} title="Not a character: remove it"
            onClick={() => remove(a)}
            className="absolute -right-2 -top-2 hidden rounded-full border border-zinc-500 bg-zinc-900 p-0.5 text-zinc-200 hover:bg-red-600 group-hover:block focus:block"
          >
            <X size={11} aria-hidden="true" />
          </button>
        </div>
      ))}
      {naming && <NameDialog appearance={naming} series={series} onClose={() => setNaming(null)} onNamed={load} />}
    </div>
  );
};
