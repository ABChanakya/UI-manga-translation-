/** Review one chapter: fix the boxes, fix the words, rebuild the page. */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, BarChart2, Check, ChevronLeft, ClipboardCheck, ChevronRight, Download, Eraser, Eye, EyeOff, HelpCircle, Languages, Layers, Loader2, Paintbrush, Replace,
  Keyboard, Redo2, RotateCw, ScanText, Square, Trash2, Undo2, UsersRound, ZoomIn, ZoomOut,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../lib/store';
import { api, messageOf, parseSfx, type ChapterAnalyticsRaw, type ChapterChecks, type ChapterRaw, type PageRaw, type SfxPlace, type SfxStyle } from '../lib/api';
import { BoxLayer } from './BoxLayer';
import { LetterLayer } from './LetterLayer';
import { SubtitleLayer } from './SubtitleLayer';
import { PaintLayer } from './PaintLayer';
import { BoxChat } from './BoxChat';
import { FontPicker } from './FontPicker';
import { LetteringHint } from './LetteringHint';
import { CharacterLayer } from './CharacterLayer';
import { Button, Dialog, Loading, fieldClass } from './ui';
import type { Box, Bubble } from '../types';

const KINDS: [string, string][] = [
  ['speech', 'Speech'], ['thought', 'Thought'], ['narration', 'Narration'],
  ['signs', 'Sign'], ['text', 'Caption'], ['sfx', 'Sound effect'],
  ['erase', 'Erase only (no text)'],
];

type EditStep = { label: string; undo: () => Promise<unknown>; redo: () => Promise<unknown> };
const MAX_HISTORY = 100;

// Image zoom, as a multiple of "fits the window".
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 6;
const ZOOM_STEP = 1.25;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

/** The panel for the selected box. */
const BoxPanel: React.FC<{
  bubble: Bubble;
  index: number;
  total: number;
  busy: string | null;
  onPatch: (updates: Partial<Bubble>) => void;
  onSaveTranslation: () => void;
  onSaveSource: () => void;
  onSaveNotes: () => void;
  onKind: (kind: string) => void;
  onFontSize: (size: number) => void;
  onRead: () => void;
  onTranslate: () => void;
  onAccept: () => void;
  onDelete: () => void;
  onUseSuggestion: (text: string) => void;
  onFont: (face: string) => void;
  onFontStyle: (style: { bold?: boolean; italic?: boolean }) => void;
  onInk: (ink: { fontColor?: string; strokeColor?: string; strokeWidth?: number }) => void;
  onKeepJapanese: (keep: boolean) => void;
  onUnsure: (unsure: boolean, question: string) => void;
  onSfxStyle: (style: SfxStyle, wholeSeries: boolean) => void;
  onSfxPlace: (place: SfxPlace) => void;
  subtitleShown: boolean;      // the page has this effect's English beside it, so it can be moved
  boxNumber: (id: number) => number | null;
}> = ({ bubble, index, total, busy, onKeepJapanese, onUnsure, onSfxStyle, onSfxPlace, subtitleShown, boxNumber, onPatch, onSaveTranslation, onSaveSource, onSaveNotes, onKind, onFontSize, onRead, onTranslate, onAccept, onDelete, onUseSuggestion, onFont, onFontStyle, onInk }) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <div className="flex-1 space-y-5 overflow-y-auto p-5">
      <h2 className="text-sm font-medium text-white">Box {index + 1} of {total}</h2>

      {bubble.kind === 'erase' && (
        <p className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100">
          Everything in this area is removed and painted over to match the art around it. Nothing is
          lettered here. Delete the box to bring the original back.
        </p>
      )}

      {bubble.kind !== 'erase' && <LetteringHint bubble={bubble} boxNumber={boxNumber} onKeepJapanese={onKeepJapanese} />}

      {bubble.kind !== 'erase' && <>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="box-source" className="text-sm text-zinc-300">Japanese</label>
          <button type="button" onClick={onRead} disabled={busy !== null} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white disabled:opacity-50">
            {busy === 'read' ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <ScanText size={13} aria-hidden="true" />}
            Read again
          </button>
        </div>
        <textarea id="box-source" rows={3} className={fieldClass} value={bubble.sourceText}
          onChange={(e) => onPatch({ sourceText: e.target.value })} onBlur={onSaveSource} />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="box-translation" className="text-sm text-zinc-300">English</label>
          <button type="button" onClick={onTranslate} disabled={busy !== null || !bubble.sourceText.trim()} className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white disabled:opacity-50">
            {busy === 'translate' ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Languages size={13} aria-hidden="true" />}
            Translate
          </button>
        </div>
        <textarea id="box-translation" rows={4} className={fieldClass} value={bubble.translation} spellCheck lang="en"
          onChange={(e) => onPatch({ translation: e.target.value })} onBlur={onSaveTranslation} />
        <p className="mt-1 text-xs text-zinc-500">Press Enter where a line should break: the lettering keeps your breaks.</p>
        {/* A doubt for the proofreader: shows on the check list (K) until it is cleared. */}
        <label className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" checked={!!bubble.unsure} onChange={(e) => onUnsure(e.target.checked, bubble.question ?? '')}
            className="h-4 w-4 accent-amber-500" />
          <HelpCircle size={14} className="text-amber-400" aria-hidden="true" />Not sure about this line
        </label>
        {bubble.unsure && (
          <input aria-label="What should the proofreader check?" placeholder="What should the proofreader check?"
            className={fieldClass} value={bubble.question ?? ''} maxLength={1000}
            onChange={(e) => onPatch({ question: e.target.value })} onBlur={() => onUnsure(true, bubble.question ?? '')} />
        )}
      </div>
      {bubble.kind === 'sfx' && (
        <div>
          {/* What the reading was matched to in the sound-effect dictionary (src/sfx). */}
          <p data-testid="sfx-match" className={cn('mb-3 rounded-md border p-3 text-sm',
            bubble.sfxMatch?.trusted ? 'border-emerald-700/50 bg-emerald-950/30 text-emerald-100' : 'border-zinc-700 bg-zinc-900 text-zinc-300')}>
            {bubble.sfxMatch?.trusted ? (
              <>Recognised: <b lang="ja">{bubble.sfxMatch.family}</b> — “{bubble.sfxMatch.english}”
                {bubble.sfxMatch.meaning && <span className="block text-xs text-emerald-300/80">{bubble.sfxMatch.meaning}</span>}</>
            ) : bubble.sfxMatch ? (
              <>Closest known sound effect: <b lang="ja">{bubble.sfxMatch.family}</b>
                {bubble.sfxMatch.english && <> (“{bubble.sfxMatch.english}”)</>}, but not close enough to trust.
                <span className="block text-xs text-zinc-500">Fix the Japanese above if it was misread, or write the English yourself.</span></>
            ) : (
              <>Not a sound effect the dictionary knows.
                <span className="block text-xs text-zinc-500">Fix the Japanese above if it was misread, or write the English yourself.</span></>
            )}
          </p>
          <label htmlFor="box-sfx" className="text-sm text-zinc-300">Sound effect</label>
          <select id="box-sfx" className={fieldClass} value={bubble.sfxStyle ?? 'series'}
            onChange={(e) => onSfxStyle(e.target.value as SfxStyle, false)}>
            <option value="series">As the series does it (automatic: a subtitle when recognised)</option>
            <option value="keep">Leave as drawn</option>
            <option value="subtitle">Small English beside it</option>
            <option value="replace">Replace with English</option>
          </select>
          {subtitleShown && (() => {
            const place = bubble.sfxPlace ?? { x: null, y: null, rotation: 0, scale: 1 };
            const custom = place.x !== null || place.rotation !== 0 || place.scale !== 1;
            const quiet = 'rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-800';
            return (
              <div className="mt-3 rounded-md border border-emerald-700/40 bg-emerald-950/20 p-3" data-testid="subtitle-controls">
                <p className="text-xs text-emerald-100">
                  Drag the green box on the page to move the English. The round knob turns it; a corner makes it bigger or smaller.
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className={quiet} onClick={() => onSfxPlace({ ...place, rotation: 0 })}>Level</button>
                  <button type="button" className={quiet} onClick={() => onSfxPlace({ ...place, rotation: 90 })}>Vertical (reads down)</button>
                  <button type="button" className={quiet} onClick={() => onSfxPlace({ ...place, rotation: -90 })}>Vertical (reads up)</button>
                  {custom && <button type="button" className={quiet} onClick={() => onSfxPlace({ x: null, y: null, rotation: 0, scale: 1 })}>Back to automatic</button>}
                </div>
              </div>
            );
          })()}
          {bubble.sfxStyle && bubble.sfxStyle !== 'series' && (
            <button type="button" onClick={() => onSfxStyle(bubble.sfxStyle as SfxStyle, true)}
              className="mt-1.5 text-xs font-medium text-primary hover:underline">
              Use this for every sound effect in the series
            </button>
          )}
        </div>
      )}
      </>}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="box-kind" className="text-sm text-zinc-300">Kind</label>
          <select id="box-kind" className={fieldClass} value={bubble.kind} onChange={(e) => onKind(e.target.value)}>
            {!KINDS.some(([value]) => value === bubble.kind) && <option value={bubble.kind}>{bubble.kind}</option>}
            {KINDS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="box-size" className="text-sm text-zinc-300">Text size</label>
          <input id="box-size" type="number" min={0} max={120} placeholder="Auto" className={fieldClass}
            value={bubble.fontSize || ''} onChange={(e) => onPatch({ fontSize: Number(e.target.value) })}
            onBlur={(e) => onFontSize(Number(e.target.value))} />
        </div>
      </div>

      <div>
        <label htmlFor="box-notes" className="text-sm text-zinc-300">Notes</label>
        <textarea id="box-notes" rows={2} className={fieldClass} value={bubble.notes ?? ''}
          onChange={(e) => onPatch({ notes: e.target.value })} onBlur={onSaveNotes} />
      </div>

      {bubble.kind !== 'erase' && bubble.kind !== 'sfx' && (
        <FontPicker text={bubble.translation} face={bubble.fontFamily} bold={bubble.fontBold} italic={bubble.fontItalic}
          onPick={onFont} onStyle={onFontStyle} />
      )}
      {bubble.kind !== 'erase' && bubble.kind !== 'sfx' && (
        // For text that sits on art: its own colour, and an outline that keeps it readable.
        <fieldset className="flex flex-wrap items-center gap-3 text-sm text-zinc-300">
          <legend className="mb-1 text-xs text-zinc-500">Colour and outline</legend>
          <label className="flex items-center gap-1.5">Text
            <input type="color" aria-label="Text colour" value={bubble.fontColor || '#000000'}
              onChange={(e) => onInk({ fontColor: e.target.value })} className="h-7 w-8 cursor-pointer rounded border border-zinc-700 bg-transparent" />
          </label>
          <label className="flex items-center gap-1.5">Outline
            <input type="color" aria-label="Outline colour" value={bubble.strokeColor || '#ffffff'}
              onChange={(e) => onInk({ strokeColor: e.target.value })} className="h-7 w-8 cursor-pointer rounded border border-zinc-700 bg-transparent" />
          </label>
          <label className="flex items-center gap-1.5">Width
            <input type="number" min={0} max={12} aria-label="Outline width" value={bubble.strokeWidth ?? 1}
              onChange={(e) => onInk({ strokeWidth: Math.max(0, Math.min(12, Number(e.target.value) || 0)) })}
              className={cn(fieldClass, 'mt-0 h-8 w-16')} />
          </label>
        </fieldset>
      )}

      {bubble.kind !== 'erase' && <BoxChat bubbleId={bubble.id} onUse={onUseSuggestion} />}
    </div>
    <div className="flex gap-2 border-t border-zinc-800 p-4">
      <Button variant="secondary" className="flex-1" onClick={onAccept}><Check size={15} aria-hidden="true" />Looks right</Button>
      <Button variant="ghost" onClick={onDelete} title="Delete box (Del)"><Trash2 size={15} aria-hidden="true" />Delete box</Button>
    </div>
  </div>
);

/** The page as a script: every box's Japanese and English, in box order. Shown while no box is picked. */
const PageLines: React.FC<{ bubbles: Bubble[]; onSelect: (id: string) => void }> = ({ bubbles, onSelect }) => (
  <div className="flex min-h-0 flex-1 flex-col text-sm">
    <h2 className="px-4 pb-2 pt-4 font-medium text-white">{bubbles.length} {bubbles.length === 1 ? 'box' : 'boxes'} on this page</h2>
    <ol className="min-h-0 flex-1 overflow-y-auto px-2">
      {bubbles.map((b, i) => (
        <li key={b.id}>
          <button type="button" onClick={() => onSelect(b.id)}
            className="flex w-full gap-3 rounded-md px-2 py-2.5 text-left hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-white">
            <span className={cn('mt-0.5 flex h-5 min-w-5 shrink-0 items-center justify-center rounded px-1 text-xs font-semibold text-white', b.kind === 'erase' ? 'bg-amber-600' : 'bg-sky-600')}>{i + 1}</span>
            {b.kind === 'erase' ? (
              <span className="text-zinc-400">Erased area</span>
            ) : (
              <span className="min-w-0 flex-1">
                {b.sourceText && <span lang="ja" className="block break-words text-zinc-400">{b.sourceText}</span>}
                {b.keepJapanese
                  ? <span className="block text-zinc-500">Stays in Japanese</span>
                  : b.translation.trim()
                    ? <span lang="en" className="block break-words text-white">{b.translation}</span>
                    : <span className="block text-zinc-500">No English yet</span>}
              </span>
            )}
          </button>
        </li>
      ))}
    </ol>
    <p className="border-t border-zinc-800 px-4 py-3 text-xs leading-relaxed text-zinc-400">
      Drag a box to move it, pull a corner to resize it, press Delete to remove it. Text missed? Use Draw box.
      Press Page done when every box is right: only finished pages teach the detector.
    </p>
  </div>
);

const SHORTCUTS: [string, string][] = [
  ['D', 'Draw a box around text'],
  ['P', 'Retouch the art by hand: brush, clone stamp, heal, restore, levels'],
  ['K', 'Check list: what to fix before the chapter goes out'],
  ['E', 'Erase an area'],
  ['C', 'Show who is on the page, to name them'],
  ['Esc', 'Stop drawing, deselect'],
  ['Delete', 'Delete the selected box'],
  ['Ctrl+Z', 'Undo'],
  ['Ctrl+Shift+Z or Ctrl+Y', 'Redo'],
  ['O', 'Switch between translated and original'],
  ['← →', 'Previous or next page'],
  ['+  −', 'Zoom the page in or out'],
  ['0', 'Fit the page to the window'],
  ['Ctrl + scroll', 'Zoom the page around the pointer'],
  ['Shift while rotating', 'Snap to 15°'],
  ['?', 'Show this list'],
];

/** Every shortcut on one sheet. On a Mac, ⌘ works wherever Ctrl is listed. */
const ShortcutsDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <Dialog title="Keyboard shortcuts" onClose={onClose}>
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {SHORTCUTS.map(([keys, what]) => (
        <React.Fragment key={keys}>
          <dt><kbd className="rounded border border-zinc-600 bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-zinc-200">{keys}</kbd></dt>
          <dd className="text-zinc-300">{what}</dd>
        </React.Fragment>
      ))}
    </dl>
    <p className="mt-4 text-xs text-zinc-500">On a Mac, use ⌘ where Ctrl is shown. Shortcuts pause while you type in a field.</p>
  </Dialog>
);

const FindReplaceDialog: React.FC<{ chapterId: string; onClose: () => void; onDone: (count: number) => void }> = ({ chapterId, onClose, onDone }) => {
  const addToast = useStore((s) => s.addToast);
  const [find, setFind] = useState('');
  const [replace, setReplace] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      // A line shows the reviewer's wording when it has one, otherwise the machine's.
      const [suggested, human] = await Promise.all(
        (['suggested_translation', 'human_translation'] as const).map((field) =>
          api.findReplaceInChapter(chapterId, { find, replace, field })),
      );
      onDone(new Set([...suggested.bubble_ids, ...human.bubble_ids]).size);
    } catch (err) {
      addToast('error', 'Could not replace', messageOf(err));
      setBusy(false);
    }
  };

  return (
    <Dialog title="Find and replace in this chapter" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm text-zinc-300">Find
          <input autoFocus required className={fieldClass} value={find} onChange={(e) => setFind(e.target.value)} />
        </label>
        <label className="block text-sm text-zinc-300">Replace with
          <input className={fieldClass} value={replace} onChange={(e) => setReplace(e.target.value)} />
        </label>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={busy}>Replace all</Button>
        </div>
      </form>
    </Dialog>
  );
};

const ROLE_LABEL: Record<string, string> = {
  translator: 'Translation', proofreader: 'Proofreading', cleaner: 'Cleaning', typesetter: 'Lettering', quality: 'Final check',
};

/** The chapter's check list: what was measured, and what the five reviewers reported. Each row opens its page and box. */
const ChecksDialog: React.FC<{
  chapterId: string; pageId?: number; onClose: () => void; onOpen: (pageNum: number, bubbleId: number | null) => void;
}> = ({ chapterId, pageId, onClose, onOpen }) => {
  const addToast = useStore((s) => s.addToast);
  const [checks, setChecks] = useState<ChapterChecks | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const load = useCallback(() => {
    api.getChapterChecks(chapterId).then(setChecks).catch((e) => addToast('error', 'Could not load the check list', messageOf(e)));
  }, [chapterId, addToast]);
  useEffect(load, [load]);
  const review = async () => {
    if (!pageId) return;
    setReviewing(true);
    try { await api.reviewPage(pageId); load(); }
    catch (e) { addToast('error', 'Could not review this page', messageOf(e)); }
    finally { setReviewing(false); }
  };
  const pages = checks ? [...new Set(checks.findings.map((f) => f.page_num))] : [];
  return (
    <Dialog title="Check list" onClose={onClose} className="max-w-2xl">
      {!checks ? <Loading /> : (
        <div className="space-y-4 text-sm text-zinc-300">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>
              {checks.findings.length === 0 ? 'Nothing found by the measured checks.' : (
                <><b className="text-white">{checks.fix}</b> to fix, <b className="text-white">{checks.look}</b> to look at.</>
              )}
              <span className="ml-2 text-zinc-500">{checks.pages_reviewed} page{checks.pages_reviewed === 1 ? '' : 's'} read by the reviewers.</span>
            </p>
            <Button onClick={review} disabled={reviewing || !pageId}
              title="The local model looks at this page as translator, proofreader, cleaner, letterer and final checker. It can be wrong: treat what it reports as hints.">
              {reviewing ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <ClipboardCheck size={15} aria-hidden="true" />}
              {reviewing ? 'Reviewing…' : 'Review this page'}
            </Button>
          </div>
          <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
            {pages.map((num) => (
              <section key={num} aria-label={`Page ${num}`}>
                <h3 className="mb-1.5 text-xs font-medium uppercase tracking-wide text-zinc-500">Page {num}</h3>
                <ul className="space-y-1.5">
                  {checks.findings.filter((f) => f.page_num === num).map((f, i) => (
                    <li key={i}>
                      <button type="button" onClick={() => onOpen(f.page_num, f.bubble_id)}
                        className="flex w-full items-start gap-2 rounded-md border border-zinc-800 px-3 py-2 text-left hover:border-zinc-600 hover:bg-zinc-800/60">
                        <span className={cn('mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium',
                          f.severity === 'fix' ? 'bg-red-950 text-red-300' : 'bg-zinc-800 text-zinc-300')}>
                          {f.severity === 'fix' ? 'Fix' : 'Look'}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="text-zinc-100">{f.message}</span>
                          <span className="mt-0.5 block text-xs text-zinc-500">
                            {ROLE_LABEL[f.role] ?? f.role}{f.source === 'reviewer' ? ' · reviewer’s opinion' : ' · measured'}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </Dialog>
  );
};

const ChapterStatsDialog: React.FC<{ chapterId: string; onClose: () => void }> = ({ chapterId, onClose }) => {
  const addToast = useStore((s) => s.addToast);
  const [stats, setStats] = useState<ChapterAnalyticsRaw | null>(null);
  useEffect(() => {
    api.getChapterAnalytics(chapterId).then(setStats).catch((e) => addToast('error', 'Could not load stats', messageOf(e)));
  }, [chapterId, addToast]);

  return (
    <Dialog title="Chapter stats" onClose={onClose}>
      {!stats ? <Loading /> : (
        <div className="space-y-4 text-sm text-zinc-300">
          <dl className="grid grid-cols-3 gap-3">
            {([['Lines', stats.total_bubbles], ['Reviewed', stats.reviewed_bubbles], ['Accepted as is', stats.accepted_bubbles]] as const).map(([label, value]) => (
              <div key={label}><dt className="text-zinc-500">{label}</dt><dd className="text-lg text-white">{value}</dd></div>
            ))}
          </dl>
          {stats.top_discrepancies.length > 0 && (
            <div>
              <h3 className="mb-2 font-medium text-white">Most changed lines</h3>
              <ul className="space-y-2">
                {stats.top_discrepancies.slice(0, 5).map((d, i) => (
                  <li key={i}><span className="text-zinc-500">{d.suggested}</span> → {d.human}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
};

export const ReviewView: React.FC = () => {
  const { id: chapterId } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const addToast = useStore((s) => s.addToast);
  const showModal = useStore((s) => s.showModal);
  const setPageTools = useStore((s) => s.setPageTools);
  const projects = useStore((s) => s.projects);
  const setActiveProject = useStore((s) => s.setActiveProject);

  const [chapter, setChapter] = useState<ChapterRaw | null>(null);
  const [pages, setPages] = useState<PageRaw[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(params.get('box'));
  const [drawing, setDrawing] = useState(false);
  const [drawKind, setDrawKind] = useState<'speech' | 'erase'>('speech');   // a text box, or an area to remove
  const [showBoxes, setShowBoxes] = useState(true);
  const [showCharacters, setShowCharacters] = useState(false);   // the character index instead of the boxes
  const [painting, setPainting] = useState(false);               // retouching the art by hand: boxes and English step aside
  const [view, setView] = useState<'translated' | 'original'>('translated');
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [version, setVersion] = useState(0);      // bumped to refetch the rebuilt image
  // Edits are counted, and a rebuild only catches up to the edits made before it started:
  // a box deleted while a rebuild ran used to be left on the page.
  const edits = useRef(0);
  const [editCount, setEditCount] = useState(0);
  const [builtCount, setBuiltCount] = useState(0);
  const dirty = editCount !== builtCount;            // changes not yet on the page image
  const setDirty = (changed: boolean) => {
    if (changed) setEditCount(++edits.current);
    else setBuiltCount(edits.current);
  };
  // Where a deleted or moved box was: the original art shows there at once, until the rebuild lands.
  const [restored, setRestored] = useState<{ box: Box; edit: number }[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [rebuilding, setRebuilding] = useState(false);
  const [takenSubtitle, setTakenSubtitle] = useState<string | null>(null);   // the sound-effect subtitle being shown as a movable handle
  const [dragged, setDragged] = useState<{ id: string; box: Box; rotation: number } | null>(null);
  const [noArt, setNoArt] = useState<number | null>(null);   // a page whose text-free art isn't built yet
  const [dialog, setDialog] = useState<'replace' | 'stats' | 'shortcuts' | 'checks' | null>(null);
  const wantBox = useRef<string | null>(null);     // the box to select once its page has loaded (from the check list)

  const stageRef = useRef<HTMLDivElement>(null);
  // Where the pointer was when zooming, so that spot stays under it.
  const zoomAnchor = useRef<{ x: number; y: number; ratio: number } | null>(null);

  /** Zoom the page image only, around a point of the stage (its centre by default). */
  const zoomBy = useCallback((factor: number, clientX?: number, clientY?: number) => {
    const el = stageRef.current;
    setZoom((z) => {
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z * factor));
      if (el && next !== z) {
        const r = el.getBoundingClientRect();
        zoomAnchor.current = { x: (clientX ?? r.left + r.width / 2) - r.left, y: (clientY ?? r.top + r.height / 2) - r.top, ratio: next / z };
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    const a = zoomAnchor.current;
    const el = stageRef.current;
    if (!a || !el) return;
    zoomAnchor.current = null;
    el.scrollLeft = (el.scrollLeft + a.x) * a.ratio - a.x;
    el.scrollTop = (el.scrollTop + a.y) * a.ratio - a.y;
  }, [zoom]);

  // Ctrl/⌘ + wheel and touchpad pinch over the page zoom the image, not the whole app.
  // Elsewhere they still do the browser's zoom (Ctrl+0 resets that).
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;     // a plain wheel scrolls the page
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomBy]);
  const textOnFocus = useRef('');

  const page = pages[pageIndex];
  const project = projects.find((p) => p.id === String(chapter?.project_id));
  const selected = bubbles.find((b) => b.id === selectedId) ?? null;
  const selectedIndex = bubbles.findIndex((b) => b.id === selectedId);
  const hasTranslated = Boolean(page?.inpainted_image_url);
  // Translated view: the art with its text erased, and the English lettered live on top,
  // so it follows a box that moves. The lettered image is used until the art exists.
  const showing = view === 'translated' && hasTranslated ? (noArt === page?.id ? 'inpainted' : 'art') : 'original';

  useEffect(() => {
    if (!chapterId) return;
    api.getChapter(chapterId).then(setChapter).catch((e) => addToast('error', 'Could not open this chapter', messageOf(e)));
    api.getChapterPages(chapterId).then((list) => {
      setPages(list);
      const wanted = list.findIndex((p) => String(p.id) === params.get('page'));
      setPageIndex(Math.max(0, wanted));
    }).catch((e) => addToast('error', 'Could not load the pages', messageOf(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the link's page and box apply only on arrival
  }, [chapterId, addToast]);

  // Opened from a link, this is what tells the tools which series is in hand.
  useEffect(() => { if (project) setActiveProject(project); }, [project, setActiveProject]);

  const pageId = page?.id;
  useEffect(() => {
    if (!pageId) return;
    let current = true;
    api.getPageBubbles(pageId).then((list) => {
      if (!current) return;
      setBubbles(list);
      if (wantBox.current && list.some((b) => b.id === wantBox.current)) setSelectedId(wantBox.current);
      wantBox.current = null;
    })
      .catch((e) => addToast('error', 'Could not load the boxes', messageOf(e)));
    return () => { current = false; };
  }, [pageId, addToast]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setStage({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const patch = useCallback((id: string, updates: Partial<Bubble>) => {
    setBubbles((list) => list.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  }, []);

  /** Run a save, and put the page right if the server refused it. */
  const attempt = useCallback(async (title: string, action: () => Promise<unknown>) => {
    try {
      await action();
      return true;
    } catch (e) {
      addToast('error', title, messageOf(e));
      return false;
    }
  }, [addToast]);

  const reload = useCallback(async () => {
    if (pageId) setBubbles(await api.getPageBubbles(pageId));
  }, [pageId]);

  // ── Undo and redo ─────────────────────────────────────────────────────────
  // Every edit records how to reverse itself. A box deleted and brought back gets a new id,
  // so steps name a box by the id it had when recorded and look up the one it has now.
  const past = useRef<EditStep[]>([]);
  const future = useRef<EditStep[]>([]);
  const renamed = useRef(new Map<string, string>());
  const [travelling, setTravelling] = useState(false);
  const [, setHistoryShown] = useState(0);
  const live = (id: string) => {
    let current = id;
    while (renamed.current.has(current)) current = renamed.current.get(current)!;
    return current;
  };
  const record = (step: EditStep) => {
    past.current = [...past.current.slice(-(MAX_HISTORY - 1)), step];
    future.current = [];
    setHistoryShown((n) => n + 1);
  };
  const forgetHistory = () => { past.current = []; future.current = []; renamed.current.clear(); setHistoryShown((n) => n + 1); };

  /** A box as the server has it now: everything needed to bring it back. */
  const snapshot = async (id: string) => (pageId ? (await api.getPageBubbles(pageId)).find((b) => b.id === live(id)) : undefined);

  /** Bring a deleted box back as it was. */
  const recreate = async (snap: Bubble, recordedId: string) => {
    if (!pageId) return;
    const made = await api.createManualBubble(pageId, {
      ...snap.box, bubble_type: snap.kind as never, mode: 'manual_text', manual_text: snap.translation || undefined,
    });
    renamed.current.set(live(recordedId), made.id);
    if (snap.rotation) await api.moveBox(made.id, snap.box, snap.rotation);
    if (snap.sourceText) await api.setBubbleSource(made.id, snap.sourceText);
    if (snap.fontFamily || snap.fontBold || snap.fontItalic || snap.fontSize) {
      const style = { font_bold: snap.fontBold, font_italic: snap.fontItalic, font_size: snap.fontSize || undefined };
      // An uploaded font removed since: the box comes back in the normal font rather than not at all.
      await api.setBubbleFont(made.id, { ...style, font_family: snap.fontFamily ?? undefined })
        .catch(() => api.setBubbleFont(made.id, style));
    }
    if (snap.notes) await api.setBubbleNotes(made.id, snap.notes);
  };

  const travel = async (direction: 'undo' | 'redo') => {
    const [from, to] = direction === 'undo' ? [past, future] : [future, past];
    const step = from.current[from.current.length - 1];
    if (!step || travelling) return;
    setTravelling(true);
    const ok = await attempt(`Could not ${direction} "${step.label}"`, direction === 'undo' ? step.undo : step.redo);
    if (ok) {
      from.current = from.current.slice(0, -1);
      to.current = [...to.current, step];
    }
    await reload();
    setDirty(true);
    setTravelling(false);
    setHistoryShown((n) => n + 1);
  };
  const undo = () => travel('undo');
  const redo = () => travel('redo');

  /** Move, turn or resize the English beside a sound effect. */
  const placeSubtitle = (id: string, place: SfxPlace) => {
    const before = bubbles.find((b) => b.id === id)?.sfxPlace ?? { x: null, y: null, rotation: 0, scale: 1 };
    record({ label: 'Move sound effect English',
             undo: () => api.setSfxPlace(live(id), before), redo: () => api.setSfxPlace(live(id), place) });
    patch(id, { sfxPlace: place }); setDirty(true);
    attempt('Could not move the English', () => api.setSfxPlace(id, place));
  };

  const readText = async (id: string) => {
    const out = await api.readBubble(id);
    patch(id, { sourceText: out.japanese_text });
    if (out.sfx_match !== undefined) {         // a sound effect: matched again, maybe new English
      const english = out.suggested_translation ?? '';
      const own = bubbles.find((b) => b.id === id)?.hasOwnEnglish;
      patch(id, { sfxMatch: parseSfx(out.sfx_match), ...(!own && english && { translation: english }) });
      setDirty(true);
    }
    return out.japanese_text;
  };

  const translate = async (id: string) => {
    const out = await api.translateBubble(id);
    patch(id, { translation: out.suggested_translation });
    setDirty(true);
  };

  const withBusy = async (kind: string, title: string, action: () => Promise<unknown>) => {
    setBusy(kind);
    await attempt(title, action);
    setBusy(null);
  };

  const createBox = async (box: Box) => {
    if (!pageId) return;
    let made: Bubble;
    try {
      made = await api.createManualBubble(pageId, { ...box, bubble_type: drawKind });
    } catch (e) {
      addToast('error', 'Could not add the box', messageOf(e));
      return;
    }
    await reload();    // the new box takes its place in reading order
    setSelectedId(made.id);
    setDirty(true);
    let removed: Bubble | undefined;
    record({
      label: drawKind === 'erase' ? 'Add erase area' : 'Add box',
      undo: async () => { removed = await snapshot(made.id); await api.deleteBubble(live(made.id)); },
      redo: async () => { if (removed) await recreate(removed, made.id); },
    });
    if (drawKind === 'erase') return;      // nothing to read: the rebuild paints the area over
    // Nothing else is needed for a new box: read it and translate it straight away.
    await withBusy('read', 'Could not read this box', async () => {
      if ((await readText(made.id)).trim()) {
        setBusy('translate');
        await translate(made.id);
      }
    });
  };

  const moveBox = async (id: string, box: Box, rotation = 0) => {
    const before = bubbles.find((b) => b.id === id);
    const was = before?.box;
    if (before) {
      const [oldBox, oldRotation] = [before.box, before.rotation ?? 0];
      record({
        label: oldRotation !== rotation ? 'Rotate box' : 'Move box',
        undo: () => api.moveBox(live(id), oldBox, oldRotation),
        redo: () => api.moveBox(live(id), box, rotation),
      });
    }
    patch(id, { box, rotation });
    setDirty(true);
    if (was) setRestored((list) => [...list, { box: was, edit: edits.current }]);
    if (!await attempt('Could not save the box', () => api.moveBox(id, box, rotation))) await reload();
  };

  const removeBox = async (id: string) => {
    const at = bubbles.findIndex((b) => b.id === id);
    const remaining = bubbles.filter((b) => b.id !== id);
    if (!await attempt('Could not delete the box', () => api.deleteBubble(id))) return;
    if (at >= 0) {
      const gone = bubbles[at];
      record({ label: 'Delete box', undo: () => recreate(gone, id), redo: () => api.deleteBubble(live(id)) });
    }
    setBubbles(remaining);
    setSelectedId(remaining[Math.min(at, remaining.length - 1)]?.id ?? null);
    setDirty(true);
    if (at >= 0) setRestored((list) => [...list, { box: bubbles[at].box, edit: edits.current }]);
  };

  /** Record a change of a box's English, so it can be undone. */
  const recordEnglish = (id: string, before: string, after: string, notes?: string) => record({
    label: 'Edit English',
    undo: () => api.correctBubble(live(id), { human_translation: before, notes }),
    redo: () => api.correctBubble(live(id), { human_translation: after, notes }),
  });

  const saveTranslation = () => {
    if (!selected || selected.translation === textOnFocus.current) return;
    recordEnglish(selected.id, textOnFocus.current, selected.translation, selected.notes);
    setDirty(true);
    attempt('Could not save the English', () => api.correctBubble(selected.id, { human_translation: selected.translation, notes: selected.notes }));
  };

  const accept = async () => {
    if (!selected) return;
    if (!await attempt('Could not save', () => api.acceptBubble(selected.id))) return;
    patch(selected.id, { status: 'ok' });
    const next = bubbles[selectedIndex + 1];
    if (next) setSelectedId(next.id);
  };

  /** Rebuild this page's image from the art and the current boxes. */
  const rebuild = useCallback(async (id: number) => {
    const startedAt = edits.current;
    setRebuilding(true);
    const ok = await attempt('Could not update the page', () => api.renderPage(id));
    setRebuilding(false);
    if (ok) {
      setBuiltCount((b) => Math.max(b, startedAt));
      setRestored((list) => list.filter((r) => r.edit > startedAt));
      setVersion((v) => v + 1);
      setPages((list) => list.map((p) => (p.id === id ? { ...p, inpainted_image_url: api.imageUrl(id, 'inpainted') } : p)));
    }
    return ok;
  }, [attempt]);

  // Bring the page image up to date a moment after the last edit, so it never falls behind the boxes.
  useEffect(() => {
    if (!dirty || !pageId || rebuilding) return;
    const timer = setTimeout(() => { rebuild(pageId); }, 1500);
    return () => clearTimeout(timer);
  }, [dirty, bubbles, pageId, rebuilding, rebuild]);

  const artMissing = async () => {
    if (!page || noArt === page.id) return;
    setNoArt(page.id);
    if (await rebuild(page.id)) setNoArt(null);
  };

  const updatePage = async () => {
    if (pageId && await rebuild(pageId)) setView('translated');
  };

  /** Leaving a page must not leave its image behind its boxes. */
  const leavePage = () => { if (dirty && pageId) rebuild(pageId); };

  const goTo = (index: number) => {
    if (index < 0 || index >= pages.length || index === pageIndex) return;
    leavePage();
    setDirty(false);
    setRestored([]);
    forgetHistory();
    setDrawing(false);
    setSelectedId(null);
    setBubbles([]);
    setPageIndex(index);
  };

  const finishPage = async () => {
    if (!pageId) return;
    if (dirty && !await rebuild(pageId)) return;
    if (!await attempt('Could not mark the page done', () => api.markBoxesDone(pageId))) return;
    setPages((list) => list.map((p) => (p.id === pageId ? { ...p, status: 'reviewed' } : p)));
    addToast('success', `Page ${page.page_num} done`);
    goTo(pageIndex + 1);
  };

  const clearPage = () => {
    if (!pageId) return;
    showModal({
      title: 'Remove every box on this page?',
      message: 'Use this when the detection is too poor to fix. You can then draw the boxes yourself.',
      confirmLabel: 'Remove all boxes',
      variant: 'danger',
      onConfirm: async () => {
        const all = bubbles;
        if (await attempt('Could not remove the boxes', () => api.clearPageBoxes(pageId))) {
          record({
            label: 'Remove all boxes',
            undo: async () => { for (const b of all) await recreate(b, b.id); },
            redo: () => api.clearPageBoxes(pageId),
          });
          setBubbles([]);
          setSelectedId(null);
          setDirty(true);
          setView('original');
          setDrawing(true);
        }
      },
    });
  };

  const startDrawing = (kind: 'speech' | 'erase' = 'speech') => {
    if (drawing && drawKind === kind) {
      setDrawing(false);
      setView('translated');        // back to the lettered page, to see the new boxes' English
      return;
    }
    setDrawKind(kind);
    setShowBoxes(true);
    if (kind === 'speech') setView('original');   // Japanese is only visible on the original, and that is what gets boxed
    setDrawing(true);
  };

  // The tool button calls whichever handlers belong to the latest render.
  // Layered files for a publisher's own tools (src/api/layers.py): opens in Krita, GIMP, Photopea.
  const download = (url: string) => { const a = document.createElement('a'); a.href = url; a.download = ''; a.click(); };
  const exportPage = () => { if (page) download(`/api/pages/${page.id}/layers.ora`); };
  const exportChapter = () => { if (chapterId) download(`/api/chapters/${chapterId}/layers.zip`); };
  const handlers = useRef({ startDrawing, clearPage, updatePage, finishPage, exportPage, exportChapter });
  handlers.current = { startDrawing, clearPage, updatePage, finishPage, exportPage, exportChapter };
  useEffect(() => {
    setPageTools([
      { id: 'draw', label: 'Draw a box', icon: Square, run: () => handlers.current.startDrawing() },
      { id: 'erase', label: 'Erase an area', icon: Eraser, run: () => handlers.current.startDrawing('erase') },
      { id: 'clear', label: 'Remove all boxes', icon: Eraser, run: () => handlers.current.clearPage() },
      { id: 'update', label: 'Update page', icon: RotateCw, run: () => handlers.current.updatePage() },
      { id: 'done', label: 'Page done', icon: Check, run: () => handlers.current.finishPage() },
      { id: 'replace', label: 'Find and replace', icon: Replace, run: () => setDialog('replace') },
      { id: 'checks', label: 'Check list', icon: ClipboardCheck, run: () => setDialog('checks') },
      { id: 'stats', label: 'Chapter stats', icon: BarChart2, run: () => setDialog('stats') },
      { id: 'layers', label: 'Download this page in layers (.ora)', icon: Layers, run: () => handlers.current.exportPage() },
      { id: 'layers-chapter', label: 'Download the chapter in layers (.zip)', icon: Download, run: () => handlers.current.exportChapter() },
    ]);
    return () => setPageTools([]);
  }, [setPageTools]);

  const shortcuts = useRef<(e: KeyboardEvent) => void>(() => {});
  shortcuts.current = (e) => {
    // A dialog open anywhere (the fonts view, a confirmation) takes the keys, Escape included.
    if (isTyping(e.target) || useStore.getState().modal || dialog || document.querySelector('[role=dialog]')) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); return; }
    if (e.key === '?') { setDialog('shortcuts'); return; }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {     // with Ctrl/⌘ these stay the browser's zoom
      if (e.key === '+' || e.key === '=') { zoomBy(ZOOM_STEP); return; }
      if (e.key === '-') { zoomBy(1 / ZOOM_STEP); return; }
      if (e.key === '0') { setZoom(1); return; }
    }
    if (e.key === 'Escape') { setDrawing(false); setSelectedId(null); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) { e.preventDefault(); removeBox(selectedId); }
    else if (e.key === 'd') startDrawing();
    else if (e.key === 'e') startDrawing('erase');
    else if (e.key === 'p') { setView('translated'); setPainting(true); }
    else if (e.key === 'k') setDialog('checks');
    else if (e.key === 'c') setShowCharacters((v) => !v);
    else if (e.key === 'o') setView((v) => (v === 'original' ? 'translated' : 'original'));
    else if (e.key === 'ArrowRight') goTo(pageIndex + 1);
    else if (e.key === 'ArrowLeft') goTo(pageIndex - 1);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => shortcuts.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const width = useMemo(() => {
    if (!natural || !stage.w) return undefined;
    const fit = Math.min((stage.w - 48) / natural.w, (stage.h - 48) / natural.h);
    return Math.round(natural.w * fit * zoom);
  }, [natural, stage, zoom]);

  const back = () => {
    leavePage();
    navigate(chapter ? `/project/${chapter.project_id}` : '/');
  };

  // max-h-screen: flex-1 alone let a zoomed image stretch the editor, and "fit" then fitted the stretch.
  return (
    <main className="flex h-screen max-h-screen min-h-0 min-w-0 flex-1 overflow-hidden bg-zinc-950 text-white">
      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b border-zinc-800 px-4 py-2 text-sm">
          <Button variant="ghost" onClick={back}><ArrowLeft size={15} aria-hidden="true" />Back</Button>
          <span className="min-w-0 flex-1 basis-20 truncate text-zinc-400">
            {project?.title}{chapter && ` · Chapter ${chapter.chapter_num}`}
          </span>

          <div className="flex items-center gap-1">
            <Button variant="ghost" aria-label="Previous page" disabled={pageIndex === 0} onClick={() => goTo(pageIndex - 1)}><ChevronLeft size={16} aria-hidden="true" /></Button>
            <span className="text-zinc-300">Page {page?.page_num ?? '–'} of {pages.length || '–'}</span>
            <Button variant="ghost" aria-label="Next page" disabled={pageIndex >= pages.length - 1} onClick={() => goTo(pageIndex + 1)}><ChevronRight size={16} aria-hidden="true" /></Button>
          </div>

          <div role="group" aria-label="Page view" className="flex rounded-md border border-zinc-700">
            {(['translated', 'original'] as const).map((option) => (
              <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}
                className={cn('px-3 py-1.5 capitalize', view === option ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white')}>
                {option}
              </button>
            ))}
          </div>

          <div className="flex items-center">
            <Button variant="ghost" aria-label="Zoom out" title="Zoom the page out (−)" onClick={() => zoomBy(1 / ZOOM_STEP)}><ZoomOut size={15} aria-hidden="true" /></Button>
            <button
              type="button" onClick={() => setZoom(1)} disabled={zoom === 1}
              title="Page zoom. Ctrl + scroll over the page zooms it; click or press 0 to fit the window. Ctrl+0 resets the browser's own zoom."
              className="min-w-12 rounded px-1.5 text-center text-xs tabular-nums text-zinc-300 hover:bg-zinc-800 disabled:hover:bg-transparent"
            >
              {zoom === 1 ? 'Fit' : `${Math.round(zoom * 100)}%`}
            </button>
            <Button variant="ghost" aria-label="Zoom in" title="Zoom the page in (+)" onClick={() => zoomBy(ZOOM_STEP)}><ZoomIn size={15} aria-hidden="true" /></Button>
          </div>

          <div className="flex items-center">
            <Button variant="ghost" aria-label="Undo" disabled={travelling || past.current.length === 0}
              title={past.current.length ? `Undo: ${past.current[past.current.length - 1].label} (Ctrl+Z)` : 'Nothing to undo'}
              onClick={undo}><Undo2 size={15} aria-hidden="true" /></Button>
            <Button variant="ghost" aria-label="Redo" disabled={travelling || future.current.length === 0}
              title={future.current.length ? `Redo: ${future.current[future.current.length - 1].label} (Ctrl+Shift+Z)` : 'Nothing to redo'}
              onClick={redo}><Redo2 size={15} aria-hidden="true" /></Button>
          </div>
          <Button variant={showCharacters ? 'primary' : 'ghost'} aria-label="Characters on this page" aria-pressed={showCharacters}
            title="Who is on this page: click a character to name them (C)" onClick={() => setShowCharacters((v) => !v)}>
            <UsersRound size={15} aria-hidden="true" />
          </Button>
          <Button variant="ghost" aria-label="Check list" title="Check list: what to fix before this chapter goes out (K)" onClick={() => setDialog('checks')}>
            <ClipboardCheck size={15} aria-hidden="true" />
          </Button>
          <Button variant="ghost" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)" onClick={() => setDialog('shortcuts')}>
            <Keyboard size={15} aria-hidden="true" />
          </Button>
          <Button variant="ghost" aria-label={showBoxes ? 'Hide boxes' : 'Show boxes'} title={showBoxes ? 'Hide boxes' : 'Show boxes'} onClick={() => setShowBoxes((s) => !s)}>
            {showBoxes ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} aria-hidden="true" />}
          </Button>
          <Button variant={drawing && drawKind === 'speech' ? 'primary' : 'secondary'} aria-pressed={drawing && drawKind === 'speech'}
            title="Draw a box (D)" onClick={() => startDrawing()}>
            <Square size={15} aria-hidden="true" />{drawing && drawKind === 'speech' ? 'Drawing' : 'Draw box'}
          </Button>
          <Button variant={painting ? 'primary' : 'secondary'} aria-pressed={painting}
            title="Retouch the art by hand: brush, clone stamp, heal, restore, levels (P)"
            onClick={() => { setView('translated'); setDrawing(false); setPainting((v) => !v); }}>
            <Paintbrush size={15} aria-hidden="true" />Retouch
          </Button>
          <Button variant={drawing && drawKind === 'erase' ? 'primary' : 'secondary'} aria-pressed={drawing && drawKind === 'erase'}
            title="Draw over anything to remove it; the art around it is painted in (E)" onClick={() => startDrawing('erase')}>
            <Eraser size={15} aria-hidden="true" />{drawing && drawKind === 'erase' ? 'Erasing' : 'Erase area'}
          </Button>
          {dirty && (
            <Button onClick={updatePage} disabled={rebuilding}>
              {rebuilding ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <RotateCw size={15} aria-hidden="true" />}
              Update page
            </Button>
          )}
          <Button variant="primary" onClick={finishPage} disabled={rebuilding || !page}>Page done</Button>
        </header>

        <div ref={stageRef} className="flex min-h-0 flex-1 overflow-auto bg-black p-6">
          {page && (
            <div className="relative m-auto shrink-0" style={{ width, aspectRatio: natural ? `${natural.w} / ${natural.h}` : undefined }}>
              {/* Swapping src in place keeps the old image up until the new one is ready. */}
              <img
                key={page.id}
                src={`${api.imageUrl(page.id, showing)}?v=${version}`}
                alt={`Page ${page.page_num}`}
                draggable={false}
                className="block w-full select-none"
                onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                onError={() => { if (showing === 'art') artMissing(); }}
              />
              {natural && showing === 'art' && restored.map(({ box: b }, i) => (
                // The original art, cut to the box, over the erased spot until the page is rebuilt.
                <div key={i} data-testid="restored" aria-hidden="true" className="pointer-events-none absolute overflow-hidden"
                  style={{
                    left: `${b.x1 / natural.w * 100}%`, top: `${b.y1 / natural.h * 100}%`,
                    width: `${(b.x2 - b.x1) / natural.w * 100}%`, height: `${(b.y2 - b.y1) / natural.h * 100}%`,
                  }}>
                  <img src={api.imageUrl(page.id, 'original')} alt="" draggable={false} className="absolute max-w-none"
                    style={{
                      width: `${natural.w / (b.x2 - b.x1) * 100}%`,
                      left: `${-b.x1 / (b.x2 - b.x1) * 100}%`, top: `${-b.y1 / (b.y2 - b.y1) * 100}%`,
                    }} />
                </div>
              ))}
              {natural && showing === 'art' && !painting && (
                <LetterLayer
                  size={natural}
                  pageId={page?.id}
                  version={version}
                  soundEffects={bubbles.filter((b) => b.kind === 'sfx' && !b.keepJapanese && b.translation.trim()).map((b) => b.id)}
                  skipSubtitleOf={showBoxes && !showCharacters ? takenSubtitle : null}
                  letters={bubbles.filter((b) => b.kind !== 'sfx' && b.kind !== 'erase' && !b.keepJapanese).map((b) => ({
                    id: b.id, text: b.translation, face: b.fontFamily, fontSize: b.fontSize,
                    box: dragged?.id === b.id ? dragged.box : b.box,
                    rotation: dragged?.id === b.id ? dragged.rotation : b.rotation,
                    bold: b.fontBold, italic: b.fontItalic, color: b.fontColor, strokeColor: b.strokeColor, strokeWidth: b.strokeWidth,
                  }))}
                />
              )}
              {natural && showCharacters && page && (
                <CharacterLayer pageId={page.id} size={natural} series={project?.title ?? ''} />
              )}
              {natural && painting && showing === 'art' && page && (
                // The cleaner's view: the art alone, no English and no boxes.
                <PaintLayer pageId={page.id} size={natural} version={version}
                  onSaved={() => { rebuild(page.id); }}
                  onError={(message) => addToast('error', 'Retouch', message)}
                  onClose={() => setPainting(false)} />
              )}
              {natural && showBoxes && !showCharacters && !painting && (
                <BoxLayer
                  boxes={bubbles.map((b) => ({ id: b.id, box: b.box, rotation: b.rotation, erase: b.kind === 'erase' }))}
                  size={natural}
                  selectedId={selectedId}
                  drawing={drawing}
                  onSelect={setSelectedId}
                  onChange={moveBox}
                  onCreate={createBox}
                  onPreview={(id, box, rotation) => setDragged(id && box ? { id, box, rotation: rotation ?? 0 } : null)}
                />
              )}
              {natural && showing === 'art' && showBoxes && !showCharacters && !painting && !drawing && page && (
                <SubtitleLayer
                  pageId={page.id}
                  version={version}
                  size={natural}
                  selectedId={selectedId}
                  place={selected?.sfxPlace}
                  onPlace={placeSubtitle}
                  onTaken={setTakenSubtitle}
                />
              )}
            </div>
          )}
        </div>

        {pages.length > 1 && (
          <nav aria-label="Pages" className="flex gap-1.5 overflow-x-auto border-t border-zinc-800 px-4 py-2">
            {pages.map((p, i) => (
              <button key={p.id} type="button" aria-current={i === pageIndex ? 'page' : undefined} onClick={() => goTo(i)}
                className={cn('relative h-9 w-9 shrink-0 rounded-md text-sm',
                  i === pageIndex ? 'bg-primary text-on-primary' : 'bg-zinc-900 text-zinc-400 hover:text-white')}>
                {p.page_num}
                {p.status === 'reviewed' && <Check size={11} className="absolute right-0.5 top-0.5" aria-label="done" />}
              </button>
            ))}
          </nav>
        )}
      </section>

      <aside className="flex w-88 shrink-0 flex-col border-l border-zinc-800 bg-zinc-900/40">
        {selected ? (
          <BoxPanel
            key={selected.id}
            bubble={selected}
            index={selectedIndex}
            total={bubbles.length}
            busy={busy}
            onPatch={(updates) => {
              if ('translation' in updates && !textOnFocus.current) textOnFocus.current = selected.translation;
              patch(selected.id, updates);
            }}
            onSaveTranslation={() => { saveTranslation(); textOnFocus.current = ''; }}
            onSaveSource={() => attempt('Could not save the Japanese', async () => {
              const id = selected.id, kind = selected.kind, own = selected.hasOwnEnglish;
              const r = await api.setBubbleSource(id, selected.sourceText);
              if (kind === 'sfx') {
                patch(id, { sfxMatch: parseSfx(r.sfx_match), ...(!own && { translation: r.suggested_translation || '' }) });
                setDirty(true);
              }
            })}
            onSaveNotes={() => attempt('Could not save the notes', () => api.setBubbleNotes(selected.id, selected.notes ?? ''))}
            onKind={(kind) => {
              const id = selected.id, before = selected.kind;
              record({ label: 'Change kind', undo: () => api.setBubbleType(live(id), before), redo: () => api.setBubbleType(live(id), kind) });
              patch(id, { kind }); setDirty(true); attempt('Could not change the kind', () => api.setBubbleType(id, kind));
            }}
            onFontSize={(size) => { setDirty(true); attempt('Could not change the size', () => api.setBubbleFont(selected.id, { font_size: size })); }}
            onRead={() => withBusy('read', 'Could not read this box', () => readText(selected.id))}
            onTranslate={() => withBusy('translate', 'Could not translate this box', () => translate(selected.id))}
            onAccept={accept}
            onDelete={() => removeBox(selected.id)}
            boxNumber={(id) => { const i = bubbles.findIndex((b) => b.id === String(id)); return i < 0 ? null : i + 1; }}
            onUnsure={(unsure, question) => {
              const id = selected.id;
              patch(id, { unsure, question: unsure ? question : '' });
              attempt('Could not save the flag', () => api.setUnsure(id, unsure, question));
            }}
            subtitleShown={takenSubtitle === selected.id}
            onSfxPlace={(place) => placeSubtitle(selected.id, place)}
            onSfxStyle={(style, wholeSeries) => {
              const id = selected.id, before = selected.sfxStyle ?? 'series';
              const after: SfxStyle = wholeSeries ? 'series' : style;
              record({ label: 'Sound effect', undo: () => api.setSfxStyle(live(id), before), redo: () => api.setSfxStyle(live(id), style, wholeSeries) });
              patch(id, { sfxStyle: after }); setDirty(true);
              attempt('Could not change the sound effect', () => api.setSfxStyle(id, style, wholeSeries));
              if (wholeSeries) addToast('success', 'Sound effects', 'Every sound effect in this series without its own choice now follows this one. Update each page to see it.');
            }}
            onKeepJapanese={(keep) => {
              const id = selected.id, before = !!selected.keepJapanese;
              record({ label: keep ? 'Keep Japanese' : 'Letter in English',
                       undo: () => api.setKeepJapanese(live(id), before), redo: () => api.setKeepJapanese(live(id), keep) });
              patch(id, { keepJapanese: keep }); setDirty(true);
              attempt('Could not change the lettering', () => api.setKeepJapanese(id, keep));
            }}
            onInk={(ink) => {
              const id = selected.id;
              const wire = (v: { fontColor?: string | null; strokeColor?: string | null; strokeWidth?: number | null }) => ({
                ...(v.fontColor != null && { font_color: v.fontColor }), ...(v.strokeColor != null && { stroke_color: v.strokeColor }),
                ...(v.strokeWidth != null && { stroke_width: v.strokeWidth }) });
              const before = { fontColor: selected.fontColor || '#000000', strokeColor: selected.strokeColor || '#ffffff', strokeWidth: selected.strokeWidth ?? 1 };
              record({ label: 'Colour and outline', undo: () => api.setBubbleFont(live(id), wire(before)),
                       redo: () => api.setBubbleFont(live(id), wire({ ...before, ...ink })) });
              patch(id, ink); setDirty(true);
              attempt('Could not change the colour', () => api.setBubbleFont(id, wire(ink)));
            }}
            onFontStyle={({ bold, italic }) => {
              const id = selected.id, before = { font_bold: !!selected.fontBold, font_italic: !!selected.fontItalic };
              const after = { font_bold: bold ?? before.font_bold, font_italic: italic ?? before.font_italic };
              record({ label: bold !== undefined ? 'Bold' : 'Italic',
                       undo: () => api.setBubbleFont(live(id), before), redo: () => api.setBubbleFont(live(id), after) });
              patch(selected.id, { ...(bold !== undefined && { fontBold: bold }), ...(italic !== undefined && { fontItalic: italic }) });
              setDirty(true);
              attempt('Could not change the style', () => api.setBubbleFont(selected.id, { font_bold: bold, font_italic: italic }));
            }}
            onFont={(face) => {
              const id = selected.id, before = selected.fontFamily || 'Bangers';
              record({ label: 'Change font', undo: () => api.setBubbleFont(live(id), { font_family: before }),
                       redo: () => api.setBubbleFont(live(id), { font_family: face }) });
              patch(selected.id, { fontFamily: face });
              setDirty(true);
              attempt('Could not change the font', () => api.setBubbleFont(selected.id, { font_family: face }));
            }}
            onUseSuggestion={(text) => {
              recordEnglish(selected.id, selected.translation, text, selected.notes);
              patch(selected.id, { translation: text });
              setDirty(true);
              attempt('Could not use that wording', () => api.correctBubble(selected.id, { human_translation: text, notes: selected.notes }));
            }}
          />
        ) : (
          <PageLines bubbles={bubbles} onSelect={setSelectedId} />
        )}
      </aside>

      {dialog === 'replace' && chapterId && (
        <FindReplaceDialog chapterId={chapterId} onClose={() => setDialog(null)} onDone={(count) => {
          setDialog(null);
          addToast('success', `Changed ${count} ${count === 1 ? 'line' : 'lines'}`, 'Update each page to letter the new words.');
          reload();
          if (count) setDirty(true);
        }} />
      )}
      {dialog === 'stats' && chapterId && <ChapterStatsDialog chapterId={chapterId} onClose={() => setDialog(null)} />}
      {dialog === 'checks' && chapterId && (
        <ChecksDialog chapterId={chapterId} pageId={page?.id} onClose={() => setDialog(null)}
          onOpen={(pageNum, bubbleId) => {
            setDialog(null);
            const index = pages.findIndex((p) => p.page_num === pageNum);
            const id = bubbleId === null ? null : String(bubbleId);
            if (index === pageIndex) setSelectedId(id);
            else { wantBox.current = id; goTo(index); }
          }} />
      )}
      {dialog === 'shortcuts' && <ShortcutsDialog onClose={() => setDialog(null)} />}
    </main>
  );
};
