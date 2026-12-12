import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Columns2, Rows3, Search } from 'lucide-react';
import { api, type ChapterToRead, type PublicChapter, type SeriesCard } from '../lib/api';
import { useStore } from '../lib/store';
import { LettersOverlay, fontsFor } from './LettersOverlay';
import { Cover } from './ui';
import type { PageLetters } from '../lib/api';

const STUDIO_ROLES = ['translator', 'editor', 'admin'];
const seriesPath = (name: string) => `/reader/${encodeURIComponent(name)}`;

/** Loads data for a screen and exposes the three states every screen must handle. */
function useLoad<T>(load: () => Promise<T>, deps: React.DependencyList) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState<{ status?: number } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setData(null);
    setFailed(null);
    load().then((d) => live && setData(d)).catch((e) => live && setFailed(e));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);
  return { data, failed, retry: () => setAttempt((n) => n + 1) };
}

const Message: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
  <div className="mx-auto max-w-md px-5 py-24 text-center">
    <h1 className="text-lg font-bold text-white">{title}</h1>
    {children && <div className="mt-3 text-sm text-zinc-400">{children}</div>}
  </div>
);

const Loading = () => <p role="status" className="py-24 text-center text-sm text-zinc-500">Loading…</p>;

const Failed: React.FC<{ retry: () => void }> = ({ retry }) => (
  <Message title="We couldn't load this">
    <button type="button" onClick={retry} className="font-semibold text-primary hover:underline">Try again</button>
  </Message>
);

export const ReaderLayout: React.FC = () => {
  const account = useStore((s) => s.account);
  return (
    <div className="min-h-screen w-full bg-[#0a0a0b] text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-900 bg-[#0a0a0b]/95 backdrop-blur">
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4" aria-label="Main">
          <Link to="/reader" className="text-xl font-black tracking-tight text-white">
            UTSUSHI<span className="text-primary">.</span>
          </Link>
          {account ? (
            STUDIO_ROLES.includes(account.role) && (
              <Link to="/" className="text-sm font-medium text-zinc-300 hover:text-white">Studio</Link>
            )
          ) : (
            <Link to="/login" className="text-sm font-medium text-zinc-300 hover:text-white">Sign in</Link>
          )}
        </nav>
      </header>
      <Outlet />
    </div>
  );
};

export const ReaderHome: React.FC = () => {
  const { data, failed, retry } = useLoad(api.publicSeries, []);
  const [query, setQuery] = useState('');
  if (failed) return <Failed retry={retry} />;
  if (!data) return <Loading />;
  if (data.length === 0) return <Message title="Nothing published yet">New series will appear here.</Message>;
  const shown = data.filter((s) => s.series_name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-condensed text-3xl font-semibold text-white">Library</h1>
        <div className="relative w-full sm:w-64">
          <Search size={15} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="search" aria-label="Search series" placeholder="Search series"
            value={query} onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-zinc-800 bg-zinc-900 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-primary"
          />
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-zinc-400">No series match “{query}”.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((s: SeriesCard) => (
            <li key={s.series_name}>
              <Link to={seriesPath(s.series_name)} className="group block">
                <Cover title={s.series_name} url={s.cover_image_url} className="transition group-hover:brightness-110" />
                <p className="mt-2 truncate text-sm font-semibold text-white">{s.series_name}</p>
                <p className="text-xs text-zinc-500">{s.chapter_count} {s.chapter_count === 1 ? 'chapter' : 'chapters'}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export const ReaderSeries: React.FC = () => {
  const { series = '' } = useParams();
  const { data, failed, retry } = useLoad(
    () => Promise.all([api.publicSeriesDetail(series), api.publicChapters(series)]), [series],
  );
  if (failed?.status === 404) return <Message title="Series not found"><Link to="/reader" className="font-semibold text-primary hover:underline">Back to the library</Link></Message>;
  if (failed) return <Failed retry={retry} />;
  if (!data) return <Loading />;
  const [detail, chapters] = data;
  const first: PublicChapter | undefined = chapters[0];
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
        <Cover title={detail.series_name} url={detail.cover_image_url} className="mx-auto max-w-[180px]" />
        <div>
          <h1 className="font-condensed text-3xl font-semibold text-white">{detail.series_name}</h1>
          {detail.synopsis && <p className="mt-3 text-sm leading-relaxed text-zinc-300">{detail.synopsis}</p>}
          {detail.tags.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {detail.tags.map((t) => <li key={t.slug} className="rounded bg-zinc-900 px-2 py-1 text-xs text-zinc-300">{t.label}</li>)}
            </ul>
          )}
          {first && (
            <Link to={`${seriesPath(series)}/${first.chapter_num}`}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:brightness-110">
              <BookOpen size={15} aria-hidden="true" /> Start reading
            </Link>
          )}
        </div>
      </div>
      <h2 className="mt-10 text-sm font-semibold text-zinc-400">Chapters</h2>
      <ol className="mt-3 divide-y divide-zinc-900 rounded-md border border-zinc-900">
        {chapters.map((c) => (
          <li key={c.id}>
            <Link to={`${seriesPath(series)}/${c.chapter_num}`} className="flex items-center justify-between px-4 py-3 text-sm hover:bg-zinc-900">
              <span className="font-medium text-white">Chapter {c.chapter_num}</span>
              <span className="text-xs text-zinc-500">{c.total_pages} pages</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
};

type ReaderPage = ChapterToRead['pages'][number];

/** A page as its cleaned art with the English drawn as real text, so the lettering stays sharp
 *  at any zoom. Shows the flat image until the text and its fonts are in, and stays on it for
 *  pages published without the text (src/api/chapters._freeze_crisp). */
const PageView: React.FC<{ page: ReaderPage; eager?: boolean }> = ({ page, eager }) => {
  const [letters, setLetters] = useState<PageLetters | null>(null);
  useEffect(() => {
    let live = true;
    setLetters(null);
    if (!page.letters_url || !page.art_url) return;
    api.getPublicLetters(page.letters_url)
      .then((l) => fontsFor(l).then(() => { if (live) setLetters(l); }))
      .catch(() => undefined);            // the flat image stays
    return () => { live = false; };
  }, [page.letters_url, page.art_url]);
  const alt = `Page ${page.page_num}`;
  if (!letters || !page.art_url) {
    return <img src={page.image_url} alt={alt} loading={eager ? 'eager' : 'lazy'} className="block w-full" />;
  }
  return (
    <div className="relative" data-testid="crisp-page">
      <img src={page.art_url} alt={alt} loading={eager ? 'eager' : 'lazy'} className="block w-full" />
      <LettersOverlay letters={letters} />
    </div>
  );
};

type ReadMode = 'scroll' | 'paged';
const MODE_KEY = 'yomu-read-mode';

function savedMode(): ReadMode {
  try {
    return localStorage.getItem(MODE_KEY) === 'paged' ? 'paged' : 'scroll';
  } catch {
    return 'scroll';
  }
}

export const ReaderChapter: React.FC = () => {
  const { series = '', chapter = '' } = useParams();
  const navigate = useNavigate();
  const number = Number(chapter);
  const { data, failed, retry } = useLoad(() => api.publicChapter(series, number), [series, number]);
  const [mode, setMode] = useState<ReadMode>(savedMode);
  const [index, setIndex] = useState(0);

  useEffect(() => { setIndex(0); window.scrollTo(0, 0); }, [series, number]);

  const go = useCallback((delta: number) => {
    if (!data) return;
    const next = index + delta;
    if (next >= 0 && next < data.pages.length) {
      setIndex(next);
      window.scrollTo(0, 0);
    } else if (next >= data.pages.length && data.next_chapter !== null) {
      navigate(`${seriesPath(series)}/${data.next_chapter}`);
    }
  }, [data, index, navigate, series]);

  useEffect(() => {
    if (mode !== 'paged') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, mode]);

  const changeMode = (m: ReadMode) => {
    setMode(m);
    try { localStorage.setItem(MODE_KEY, m); } catch { /* private window: just not remembered */ }
  };

  if (!Number.isInteger(number)) return <Navigate to={seriesPath(series)} replace />;
  if (failed?.status === 404) return <Message title="Chapter not found"><Link to={seriesPath(series)} className="font-semibold text-primary hover:underline">Back to the series</Link></Message>;
  if (failed) return <Failed retry={retry} />;
  if (!data) return <Loading />;

  const chapterLink = (n: number | null, label: string, Icon: typeof ArrowLeft) => n === null ? (
    <span className="w-24" />
  ) : (
    <Link to={`${seriesPath(series)}/${n}`} className="flex w-24 items-center gap-1 text-sm text-zinc-300 hover:text-white">
      {label === 'Previous' && <Icon size={15} aria-hidden="true" />}{label}{label === 'Next' && <Icon size={15} aria-hidden="true" />}
    </Link>
  );

  return (
    <main className="mx-auto max-w-3xl pb-12">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Link to={seriesPath(series)} className="min-w-0 truncate text-sm font-medium text-zinc-300 hover:text-white">
          {data.series_name} · Chapter {data.chapter_num}
        </Link>
        <div className="flex shrink-0 rounded-md border border-zinc-800" role="group" aria-label="Reading mode">
          <button type="button" aria-label="Scroll" aria-pressed={mode === 'scroll'} onClick={() => changeMode('scroll')}
            className={`p-2 ${mode === 'scroll' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}><Rows3 size={15} aria-hidden="true" /></button>
          <button type="button" aria-label="One page at a time" aria-pressed={mode === 'paged'} onClick={() => changeMode('paged')}
            className={`p-2 ${mode === 'paged' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}><Columns2 size={15} aria-hidden="true" /></button>
        </div>
      </div>

      {mode === 'scroll' ? (
        <div>
          {data.pages.map((p) => <PageView key={p.page_num} page={p} eager={p.page_num < 3} />)}
        </div>
      ) : (
        <div>
          <button type="button" onClick={() => go(1)} aria-label="Next page" className="block w-full">
            {data.pages[index] && <PageView key={data.pages[index].page_num} page={data.pages[index]} eager />}
          </button>
          <div className="mt-3 flex items-center justify-center gap-4 text-sm text-zinc-400">
            <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous page" className="p-2 disabled:opacity-30"><ArrowLeft size={16} aria-hidden="true" /></button>
            <span aria-live="polite">{index + 1} / {data.pages.length}</span>
            <button type="button" onClick={() => go(1)} aria-label="Next" className="p-2"><ArrowRight size={16} aria-hidden="true" /></button>
          </div>
        </div>
      )}

      <nav className="mt-6 flex items-center justify-between px-4" aria-label="Chapters">
        {chapterLink(data.previous_chapter, 'Previous', ArrowLeft)}
        <Link to={seriesPath(series)} className="text-sm text-zinc-500 hover:text-white">All chapters</Link>
        <span className="flex w-24 justify-end">{chapterLink(data.next_chapter, 'Next', ArrowRight)}</span>
      </nav>
    </main>
  );
};
