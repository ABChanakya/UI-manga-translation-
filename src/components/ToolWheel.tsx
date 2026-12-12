/** One round button that opens every tool, so the screens themselves can stay clean. */
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Check, Images, Pencil, ScrollText, BookOpen, BookText, Inbox, KanbanSquare, Library, ListChecks, Palette, Scale, Settings, Trash2, UsersRound, Wrench, X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore, type Tool } from '../lib/store';
import {
  api, messageOf, type ChapterSummary, type CharacterAppearanceRaw, type CharacterIndexRaw, type CharacterProfileRaw, type NameToCheck,
} from '../lib/api';
import { Button, Dialog, Loading, fieldClass } from './ui';

const ColorizeDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const addToast = useStore((s) => s.addToast);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    api.colorizeStatus().then((s) => setAvailable(s.available)).catch(() => setAvailable(false));
  }, []);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result); }, [result]);

  const run = async (file: File) => {
    setBusy(true);
    try {
      setResult(URL.createObjectURL(await api.colorize(file)));
    } catch (e) {
      addToast('error', 'Could not colorize this page', messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog title="Colorize a page" onClose={onClose}>
      {available === null ? <Loading /> : !available ? (
        <p className="text-sm text-zinc-400">Colorization is not set up on this server yet.</p>
      ) : (
        <div className="space-y-4 text-sm text-zinc-300">
          <label className="block">Choose a page
            <input type="file" accept=".jpg,.jpeg,.png,.webp" className={fieldClass} disabled={busy}
              onChange={(e) => { const file = e.target.files?.[0]; if (file) run(file); }} />
          </label>
          {busy && <Loading label="Colorizing…" />}
          {result && (
            <>
              <img src={result} alt="Colorized page" className="max-h-96 w-full object-contain" />
              <a href={result} download="colorized.png" className="text-primary hover:underline">Download</a>
            </>
          )}
        </div>
      )}
    </Dialog>
  );
};

type CharacterForm = {
  name: string; japanese: string; pronouns: string; role: string; voice_prompt: string;
  register: CharacterProfileRaw['register']; honorific_policy: CharacterProfileRaw['honorific_policy'];
};
const BLANK: CharacterForm = { name: '', japanese: '', pronouns: '', role: '', voice_prompt: '', register: 'casual', honorific_policy: 'localized' };
const PRONOUNS = ['', 'she/her', 'he/him', 'they/them', 'it/its'];
const REGISTERS: [CharacterProfileRaw['register'], string][] = [
  ['casual', 'Casual'], ['formal', 'Formal / polite'], ['archaic', 'Archaic / old-fashioned'], ['military', 'Military'],
];
const HONORIFICS: [CharacterProfileRaw['honorific_policy'], string][] = [
  ['localized', 'Translate them (Mr., Lady…)'], ['keep', 'Keep them (-san, -sama…)'], ['omit', 'Drop them'],
];

/** The series' characters, as the translator sees them: names in both languages, pronouns,
 *  role and how they talk. Stored in the series file (profiles/<series>.json). */
const KIND: Record<string, string> = { character: 'person', place: 'place', attack: 'ability', item: 'item' };

/** What the translator named on its own: used already, but only kept once someone has checked it. */
const NamesToCheck: React.FC<{ series: string; onAccepted: () => void }> = ({ series, onAccepted }) => {
  const addToast = useStore((s) => s.addToast);
  const [names, setNames] = useState<NameToCheck[]>([]);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const key = (n: NameToCheck) => `${n.kind}-${n.id}`;

  useEffect(() => { api.namesToCheck(series).then(setNames).catch(() => setNames([])); }, [series]);

  const done = (n: NameToCheck) => setNames((list) => list.filter((x) => key(x) !== key(n)));
  const accept = async (n: NameToCheck) => {
    const english = (edits[key(n)] ?? n.english).trim();
    try {
      await api.acceptName(series, n, english !== n.english ? english : undefined);
      done(n);
      onAccepted();
    } catch (err) { addToast('error', 'Could not accept the name', messageOf(err)); }
  };
  const reject = async (n: NameToCheck) => {
    try {
      await (n.kind === 'character' ? api.deleteCharacter(n.id) : api.deleteGlossaryTerm(n.id));
      done(n);
    } catch (err) { addToast('error', 'Could not remove the name', messageOf(err)); }
  };

  if (names.length === 0) return null;
  return (
    <section aria-label="Names to check" className="rounded-md border border-amber-700/50 bg-amber-950/20 p-3">
      <h3 className="text-xs font-medium text-amber-200">Names to check ({names.length})</h3>
      <p className="mb-2 text-xs text-zinc-400">The translator named these on its own. They're used until you remove them; people join the characters once accepted.</p>
      <ul className="max-h-48 space-y-1.5 overflow-y-auto">
        {names.map((n) => (
          <li key={key(n)} className="flex items-center gap-2">
            <span className="w-24 shrink-0 truncate text-zinc-300" title={n.japanese}>{n.japanese || '—'}</span>
            <input aria-label={`English for ${n.japanese || n.english}`} className={cn(fieldClass, 'mt-0 h-8 min-w-0 flex-1')}
              value={edits[key(n)] ?? n.english} onChange={(e) => setEdits((m) => ({ ...m, [key(n)]: e.target.value }))} />
            <span className="w-14 shrink-0 text-[11px] text-zinc-500">{KIND[n.category] ?? n.category}</span>
            <Button variant="ghost" className="h-8 px-2" aria-label={`Accept ${n.english}`} title="Accept" onClick={() => accept(n)}>
              <Check size={14} aria-hidden="true" />
            </Button>
            <Button variant="ghost" className="h-8 px-2" aria-label={`Not a name: ${n.english}`} title="Not a name: remove it for good" onClick={() => reject(n)}>
              <Trash2 size={14} aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
};

/** The story so far: the summaries the translator reads before each new chapter. */
const StoryDialog: React.FC<{ series: string; onClose: () => void }> = ({ series, onClose }) => {
  const addToast = useStore((s) => s.addToast);
  const [list, setList] = useState<ChapterSummary[] | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    api.summaries(series).then(setList).catch((e) => { setList([]); addToast('error', 'Could not load the summaries', messageOf(e)); });
  }, [series, addToast]);

  const change = (num: number, summary: string) =>
    setList((l) => (l ?? []).map((c) => (c.chapter_num === num ? { ...c, summary } : c)));
  const save = async (c: ChapterSummary) => {
    try { await api.saveSummary(series, c.chapter_num, c.summary); addToast('success', `Chapter ${c.chapter_num} saved`, ''); }
    catch (err) { addToast('error', 'Could not save the summary', messageOf(err)); }
  };
  const write = async (c: ChapterSummary) => {
    if (c.chapter_id === undefined) return;
    setBusy(c.chapter_num);
    try { change(c.chapter_num, (await api.writeSummary(c.chapter_id)).summary); }
    catch (err) { addToast('error', 'Could not write the summary', messageOf(err)); }
    finally { setBusy(null); }
  };

  return (
    <Dialog title={`Story so far: ${series}`} onClose={onClose} className="max-w-xl">
      {!list ? <Loading /> : list.length === 0 ? <p className="text-sm text-zinc-400">No chapters yet.</p> : (
        <div className="space-y-3 text-sm text-zinc-300">
          <p className="text-zinc-400">Each chapter is translated with the summaries of the two before it. New chapters get one when they finish; fix anything wrong here.</p>
          <ul className="max-h-[60vh] space-y-3 overflow-y-auto">
            {list.map((c) => (
              <li key={c.chapter_num}>
                <label className="block text-xs font-medium text-zinc-400">Chapter {c.chapter_num}
                  <textarea rows={3} className={fieldClass} value={c.summary} placeholder="No summary yet"
                    onChange={(e) => change(c.chapter_num, e.target.value)} />
                </label>
                <div className="mt-1 flex justify-end gap-2">
                  <Button variant="ghost" className="h-7 px-2 text-xs" disabled={busy !== null} onClick={() => write(c)}>
                    {busy === c.chapter_num ? 'Writing…' : c.summary ? 'Write again' : 'Write it'}
                  </Button>
                  <Button variant="secondary" className="h-7 px-2 text-xs" onClick={() => save(c)}>Save</Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Dialog>
  );
};

const CharactersDialog: React.FC<{ series: string; onClose: () => void }> = ({ series, onClose }) => {
  const addToast = useStore((s) => s.addToast);
  const [list, setList] = useState<CharacterProfileRaw[] | null>(null);
  const [form, setForm] = useState<CharacterForm>(BLANK);
  const [editing, setEditing] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<CharacterIndexRaw | null>(null);
  const [viewing, setViewing] = useState<CharacterProfileRaw | null>(null);
  const [seen, setSeen] = useState<CharacterAppearanceRaw[] | null>(null);
  const navigate = useNavigate();
  const set = (field: keyof CharacterForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  useEffect(() => {
    api.listCharacters(series).then(setList).catch((e) => addToast('error', 'Could not load characters', messageOf(e)));
  }, [series, addToast]);

  // The index runs in the background, a chapter at a time: keep its progress current while it works.
  const working = index?.chapters.some((c) => c.status === 'queued' || c.status === 'running');
  useEffect(() => {
    const load = () => api.getCharacterIndex(series).then(setIndex).catch(() => setIndex(null));
    load();
    if (!working) return;
    const timer = setInterval(load, 4000);
    return () => clearInterval(timer);
  }, [series, working]);

  const indexAll = async () => {
    try { setIndex(await api.indexSeries(series)); }
    catch (err) { addToast('error', 'Could not start the character index', messageOf(err)); }
  };

  const showAppearances = async (c: CharacterProfileRaw) => {
    setViewing(c);
    setSeen(null);
    try { setSeen(await api.characterAppearances(series, c.id)); }
    catch (err) { addToast('error', 'Could not load where they appear', messageOf(err)); }
  };
  const open = (a: CharacterAppearanceRaw) => { onClose(); navigate(`/review/${a.chapter_id}?page=${a.page_id}`); };

  const q = query.trim().toLowerCase();
  const shown = (list ?? []).filter((c) => !q || c.name.toLowerCase().includes(q) || (c.japanese ?? '').includes(query.trim()));
  const indexed = index?.chapters.filter((c) => c.status === 'done').length ?? 0;

  const edit = (c: CharacterProfileRaw) => {
    setEditing(c.id);
    setForm({ name: c.name, japanese: c.japanese ?? '', pronouns: c.pronouns ?? '', role: c.role, voice_prompt: c.voice_prompt,
              register: c.register, honorific_policy: c.honorific_policy });
  };
  const reset = () => { setEditing(null); setForm(BLANK); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing !== null) {
        const saved = await api.updateCharacter(editing, form);
        setList((current) => (current ?? []).map((c) => (c.id === editing ? saved : c)));
      } else {
        const made = await api.createCharacter(series, form);
        setList((current) => [...(current ?? []), made]);
      }
      reset();
    } catch (err) {
      addToast('error', 'Could not save the character', messageOf(err));
    }
  };

  const remove = async (id: number) => {
    try {
      await api.deleteCharacter(id);
      setList((current) => (current ?? []).filter((c) => c.id !== id));
      if (editing === id) reset();
    } catch (err) {
      addToast('error', 'Could not remove the character', messageOf(err));
    }
  };

  return (
    <Dialog title={viewing ? `${viewing.name} in ${series}` : `Characters in ${series}`} onClose={onClose} className="max-w-xl">
      {viewing ? (
        <div className="space-y-3 text-sm text-zinc-300">
          <Button variant="ghost" onClick={() => setViewing(null)}>← All characters</Button>
          {!seen ? <Loading /> : seen.length === 0 ? (
            <p className="text-zinc-400">Not found on any indexed page yet. Name them on a page in the editor (the characters button), and every other appearance is found.</p>
          ) : (
            <>
              <p className="text-zinc-400">Seen {seen.length} times, first in chapter {seen[0].chapter_num}, page {seen[0].page_num}. Click a picture to open that page.</p>
              <ul aria-label="Appearances" className="grid max-h-[60vh] grid-cols-3 gap-2 overflow-y-auto">
                {seen.map((a) => (
                  <li key={a.id} className="rounded-md border border-zinc-800 bg-zinc-950 p-1.5">
                    <button type="button" onClick={() => open(a)} className="block w-full" aria-label={`Chapter ${a.chapter_num}, page ${a.page_num}`}>
                      <img src={a.crop_url} alt="" loading="lazy" className="mx-auto h-28 object-contain" />
                    </button>
                    <p className="mt-1 text-[11px] text-zinc-400">Ch {a.chapter_num} · p {a.page_num}{a.is_reference && ' · named here'}</p>
                    {a.lines.slice(0, 2).map((l, i) => (
                      <p key={i} className="line-clamp-2 text-[11px] text-zinc-200">“{l.english || l.japanese}”</p>
                    ))}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : !list ? <Loading /> : (
        <div className="space-y-4 text-sm text-zinc-300">
          <NamesToCheck series={series} onAccepted={() => api.listCharacters(series).then(setList).catch(() => {})} />
          <input aria-label="Find a character" className={fieldClass} placeholder="Find a character by name…" value={query}
            onChange={(e) => setQuery(e.target.value)} />
          {index?.available && (
            <div className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">
              <span>
                Character index (research): {indexed} of {index.chapters.length} chapters
                {working ? ', working…' : ''} · {index.appearances} appearances found
              </span>
              {indexed + (index.chapters.filter((c) => c.status === 'queued' || c.status === 'running').length) < index.chapters.length && (
                <Button variant="secondary" className="h-7 px-2 text-xs" onClick={indexAll}>Index all chapters</Button>
              )}
            </div>
          )}
          {list.length === 0 && <p className="text-zinc-400">No characters yet. Add one so the translator keeps their name and voice.</p>}
          <ul className="max-h-64 divide-y divide-zinc-800 overflow-y-auto">
            {shown.map((c) => (
              <li key={c.id} className={cn('flex items-start justify-between gap-3 py-2', editing === c.id && 'bg-zinc-800/50')}>
                <div className="min-w-0">
                  <p className="font-medium text-white">
                    {c.name}{c.japanese && <span className="ml-2 font-normal text-zinc-400">{c.japanese}</span>}
                    {c.pronouns && <span className="ml-2 text-xs font-normal text-zinc-500">({c.pronouns})</span>}
                  </p>
                  {(c.role || c.voice_prompt) && <p className="text-zinc-400">{[c.role, c.voice_prompt].filter(Boolean).join(' · ')}</p>}
                  {index?.characters[String(c.id)] && (
                    <p className="text-xs text-zinc-500">
                      Seen {index.characters[String(c.id)].appearances}× · first in chapter {index.characters[String(c.id)].first_chapter}, page {index.characters[String(c.id)].first_page}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0">
                  {index?.available && (
                    <Button variant="ghost" aria-label={`Where ${c.name} appears`} title="Where they appear" onClick={() => showAppearances(c)}>
                      <Images size={14} aria-hidden="true" />
                    </Button>
                  )}
                  <Button variant="ghost" aria-label={`Edit ${c.name}`} onClick={() => edit(c)}><Pencil size={14} aria-hidden="true" /></Button>
                  <Button variant="ghost" aria-label={`Remove ${c.name}`} title="Delete this name: from the series, its translations and every page"
                    onClick={() => remove(c.id)}><Trash2 size={14} aria-hidden="true" /></Button>
                </div>
              </li>
            ))}
          </ul>
          <form onSubmit={save} className="space-y-3 border-t border-zinc-800 pt-4" aria-label={editing !== null ? 'Edit character' : 'Add character'}>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">Name
                <input required className={fieldClass} value={form.name} placeholder="Arisa" onChange={set('name')} />
              </label>
              <label className="block">Japanese name
                <input className={fieldClass} value={form.japanese} placeholder="アリサ" onChange={set('japanese')} />
              </label>
              <label className="block">Pronouns
                <select className={fieldClass} value={form.pronouns} onChange={set('pronouns')}>
                  {PRONOUNS.map((p) => <option key={p} value={p}>{p || 'Not set'}</option>)}
                </select>
              </label>
              <label className="block">Role
                <input className={fieldClass} value={form.role} placeholder="Reincarnated princess" onChange={set('role')} />
              </label>
            </div>
            <label className="block">How they talk
              <input className={fieldClass} value={form.voice_prompt} placeholder="Blunt, short sentences" onChange={set('voice_prompt')} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">Speech
                <select className={fieldClass} value={form.register} onChange={set('register')}>
                  {REGISTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </label>
              <label className="block">Honorifics
                <select className={fieldClass} value={form.honorific_policy} onChange={set('honorific_policy')}>
                  {HONORIFICS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              {editing !== null && <Button variant="ghost" onClick={reset}>Cancel</Button>}
              <Button type="submit" variant="primary">{editing !== null ? 'Save character' : 'Add character'}</Button>
            </div>
          </form>
        </div>
      )}
    </Dialog>
  );
};

/** Already one click away wherever the sidebar is on screen. */
const IN_SIDEBAR = new Set(['library', 'queue', 'board', 'glossary', 'reader', 'settings']);

export const ToolWheel: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pageTools = useStore((s) => s.pageTools);
  const activeProject = useStore((s) => s.activeProject);
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<'colorize' | 'characters' | 'story' | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);

  // The same screens App hides the sidebar on.
  const sidebarShown = !location.pathname.startsWith('/review/') && location.pathname !== '/setup';
  const go = (path: string) => () => navigate(path);
  const everywhere: Tool[] = [
    { id: 'library', label: 'Library', icon: Library, run: go('/') },
    { id: 'queue', label: 'Review queue', icon: ListChecks, run: go('/review-queue') },
    { id: 'board', label: 'Board', icon: KanbanSquare, run: go('/kanban') },
    { id: 'glossary', label: 'Glossary', icon: BookText, run: go('/glossary'), disabled: !activeProject, hint: 'Open a series first' },
    { id: 'characters', label: 'Characters', icon: UsersRound, run: () => setDialog('characters'), disabled: !activeProject, hint: 'Open a series first' },
    { id: 'story', label: 'Story so far', icon: ScrollText, run: () => setDialog('story'), disabled: !activeProject, hint: 'Open a series first' },
    { id: 'colorize', label: 'Colorize a page', icon: Palette, run: () => setDialog('colorize') },
    { id: 'compare', label: 'Compare engines', icon: Scale, run: go('/ab-harness') },
    { id: 'inbox', label: 'Inbox', icon: Inbox, run: go('/notifications') },
    { id: 'reader', label: 'Reader site', icon: BookOpen, run: go('/reader') },
    { id: 'settings', label: 'Settings', icon: Settings, run: go('/settings') },
  ];

  const row = (tool: Tool) => (
    <li key={tool.id}>
      <button
        type="button"
        role="menuitem"
        disabled={tool.disabled}
        title={tool.disabled ? tool.hint : undefined}
        onClick={() => { setOpen(false); tool.run(); }}
        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-zinc-200 hover:bg-zinc-800 disabled:text-zinc-600 disabled:hover:bg-transparent"
      >
        <tool.icon size={16} aria-hidden="true" />
        {tool.label}
      </button>
    </li>
  );

  // Over the page editor it stays dark in both modes, like the editor itself.
  return (
    <div ref={root} data-theme={location.pathname.startsWith('/review/') ? 'dark' : undefined}
      className={cn('fixed bottom-5 z-40 text-on-surface', location.pathname.startsWith('/review/') ? 'right-[23.5rem]' : 'right-5')}>
      {open && (
        <div role="menu" aria-label="Tools" className="absolute bottom-14 right-0 max-h-[80vh] w-64 overflow-y-auto rounded-lg border border-zinc-700 bg-zinc-900 p-2 shadow-2xl">
          {pageTools.length > 0 && (
            <>
              <h2 className="px-3 py-1.5 text-xs font-medium text-zinc-500">On this page</h2>
              <ul>{pageTools.map(row)}</ul>
              <div className="my-2 border-t border-zinc-800" />
            </>
          )}
          <ul>{(sidebarShown ? everywhere.filter((t) => !IN_SIDEBAR.has(t.id)) : everywhere).map(row)}</ul>
        </div>
      )}
      <button
        type="button"
        aria-label={open ? 'Close tools' : 'Open tools'}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        title="Tools"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-200 shadow-lg hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {open ? <X size={18} aria-hidden="true" /> : <Wrench size={18} aria-hidden="true" />}
      </button>

      {dialog === 'colorize' && <ColorizeDialog onClose={() => setDialog(null)} />}
      {dialog === 'characters' && activeProject && <CharactersDialog series={activeProject.title} onClose={() => setDialog(null)} />}
      {dialog === 'story' && activeProject && <StoryDialog series={activeProject.title} onClose={() => setDialog(null)} />}
    </div>
  );
};
