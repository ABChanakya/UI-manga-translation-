import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import type { Chapter, Project } from '../types';
import { Button, Cover, EmptyState, Loading, Page, PageHeader, Progress, fieldClass } from './ui';

const SeriesCard: React.FC<{ project: Project }> = ({ project }) => (
  <Link to={`/project/${project.id}`} className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
    <Cover title={project.title} url={project.cover} className="transition group-hover:-translate-y-1 group-hover:brightness-110 motion-reduce:transform-none" />
    <p className="mt-3 truncate text-sm font-semibold text-white">{project.title}</p>
    <p className="mt-0.5 text-xs text-zinc-400">
      {project.chapters} {project.chapters === 1 ? 'chapter' : 'chapters'}
    </p>
  </Link>
);

const NewSeriesDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const navigate = useNavigate();
  const { projects, setProjects, addToast } = useStore();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const project = await api.createProject(name.trim());
      setProjects([project, ...projects]);
      navigate(`/project/${project.id}`);
    } catch (err) {
      addToast('error', 'Could not create series', (err as Error).message);
      setBusy(false);
    }
  };

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-full max-w-sm rounded-lg border border-zinc-800 bg-zinc-900 p-6 text-white backdrop:bg-black/70">
      <form onSubmit={create}>
        <h2 className="text-lg font-semibold">New series</h2>
        <label htmlFor="series-name" className="mt-4 block text-sm text-zinc-300">Title</label>
        <input id="series-name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => ref.current?.close()}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={busy || !name.trim()}>Create series</Button>
        </div>
      </form>
    </dialog>
  );
};

type Waiting = { project: Project; chapter: Chapter };

/** Chapters that are translated and still have lines no person has checked, fewest left first. */
const WaitingForYou: React.FC<{ projects: Project[] }> = ({ projects }) => {
  const [rows, setRows] = useState<Waiting[] | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all(projects.map(async (project) =>
      (await api.getProjectChapters(project.title)).map((chapter) => ({ project, chapter }))))
      .then((lists) => {
        if (!live) return;
        const open = lists.flat().filter(({ chapter }) => chapter.status === 'In Progress' && chapter.bubbles > (chapter.reviewedCount ?? 0));
        open.sort((a, b) => (a.chapter.bubbles - (a.chapter.reviewedCount ?? 0)) - (b.chapter.bubbles - (b.chapter.reviewedCount ?? 0)));
        setRows(open);
      })
      .catch(() => live && setRows([]));
    return () => { live = false; };
  }, [projects]);

  if (!rows || rows.length === 0) return null;
  return (
    <section aria-labelledby="waiting" className="mb-12">
      <div className="mb-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id="waiting" className="text-lg font-semibold text-white">Waiting for you</h2>
        <Link to="/review-queue" className="text-sm font-medium text-primary hover:underline">Open review queue</Link>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.slice(0, 3).map(({ project, chapter }) => {
          const done = chapter.reviewedCount ?? 0;
          return (
            <li key={chapter.id} className="flex gap-4 rounded-md border-2 border-white bg-zinc-900 p-4 shadow-[5px_5px_0_var(--color-primary)]">
              <div className="w-16 shrink-0"><Cover title={project.title} url={project.cover} /></div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Link to={`/project/${project.id}`} className="self-start max-w-full truncate text-xs text-zinc-400 hover:text-white hover:underline">{project.title}</Link>
                <h3 className="text-base font-semibold text-white">Chapter {chapter.number}</h3>
                <p className="text-xs text-zinc-400">{done} of {chapter.bubbles} lines checked</p>
                <Progress done={done} total={chapter.bubbles} label={`Lines checked in ${project.title}, chapter ${chapter.number}`} />
                <Link to={`/review/${chapter.id}`} className="mt-1 inline-flex items-center gap-1 self-start text-sm font-semibold text-primary hover:underline">
                  Continue review <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export const Dashboard: React.FC = () => {
  const { projects, isLoading, loadError, loadProjects } = useStore();
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const shown = projects.filter((p) => p.title.toLowerCase().includes(query.trim().toLowerCase()));

  const newSeries = (
    <Button variant="primary" onClick={() => setCreating(true)}>
      <Plus size={16} aria-hidden="true" /> New series
    </Button>
  );

  return (
    <Page wide>
      <PageHeader title="Library"
        subtitle={projects.length > 0 ? `${projects.length} series in your studio.` : undefined}
        action={projects.length > 0 ? newSeries : undefined} />

      {projects.length > 0 && !loadError && <WaitingForYou projects={projects} />}

      {projects.length > 0 && <h2 className="mb-4 text-lg font-semibold text-white">All series</h2>}

      {projects.length > 6 && (
        <div className="relative mb-6 max-w-xs">
          <Search size={15} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input type="search" aria-label="Search series" placeholder="Search series" value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-zinc-800 bg-zinc-900 py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-primary" />
        </div>
      )}

      {loadError ? (
        <EmptyState title="Couldn't load your library" action={<Button onClick={loadProjects}>Try again</Button>} />
      ) : isLoading && projects.length === 0 ? (
        <Loading />
      ) : projects.length === 0 ? (
        <EmptyState title="Your library is empty" action={newSeries}>Create a series, then upload its first chapter.</EmptyState>
      ) : shown.length === 0 ? (
        <EmptyState title={`No series match “${query}”`} />
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {shown.map((p) => <SeriesCard key={p.id} project={p} />)}
        </div>
      )}

      {creating && <NewSeriesDialog onClose={() => setCreating(false)} />}
    </Page>
  );
};
