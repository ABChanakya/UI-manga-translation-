/** Where every chapter stands, across all series, from upload to the reader site. */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Eye, Languages, Send } from 'lucide-react';
import { useStore } from '../lib/store';
import { api, messageOf } from '../lib/api';
import { cn } from '../lib/utils';
import { Button, Cover, EmptyState, Loading, Page, PageHeader, Progress, fieldClass } from './ui';
import type { Chapter, Project } from '../types';

type Row = { project: Project; chapter: Chapter };
type Stage = 'queued' | 'translating' | 'review' | 'ready' | 'published';

const left = (c: Chapter) => Math.max(0, c.bubbles - (c.reviewedCount ?? 0));

const stageOf = (c: Chapter): Stage =>
  c.status === 'Complete' ? 'published'
    : c.status === 'Processing' ? (c.queued ? 'queued' : 'translating')
      : left(c) > 0 ? 'review' : 'ready';

const COLUMNS: { stage: Stage; title: string; hint: string; empty: string; icon: typeof Clock; edge: string }[] = [
  { stage: 'queued', title: 'Queued', hint: 'Uploaded. Waits for the chapters before it.', empty: 'Nothing waiting.', icon: Clock, edge: 'border-zinc-600' },
  { stage: 'translating', title: 'Translating', hint: 'Finding the text, translating it and erasing the Japanese.', empty: 'Nothing is being translated.', icon: Languages, edge: 'border-amber-400' },
  { stage: 'review', title: 'Needs review', hint: 'A person checks every line against the page.', empty: 'No chapter needs a check.', icon: Eye, edge: 'border-sky-400' },
  { stage: 'ready', title: 'Ready to publish', hint: 'Every line checked. Read it through once, then publish.', empty: 'Nothing is ready yet.', icon: Send, edge: 'border-primary' },
  { stage: 'published', title: 'Published', hint: 'Live on the reader site.', empty: 'Nothing is on the reader site yet.', icon: CheckCircle2, edge: 'border-emerald-400' },
];

export const KanbanView: React.FC = () => {
  const navigate = useNavigate();
  const projects = useStore((s) => s.projects);
  const account = useStore((s) => s.account);
  const addToast = useStore((s) => s.addToast);
  const canPublish = account?.role === 'editor' || account?.role === 'admin';
  const [rows, setRows] = useState<Row[] | null>(null);
  const [series, setSeries] = useState('');

  const load = useCallback(async () => {
    try {
      const lists = await Promise.all(projects.map(async (project) =>
        (await api.getProjectChapters(project.title)).map((chapter) => ({ project, chapter }))));
      setRows(lists.flat());
    } catch (e) {
      addToast('error', 'Could not load the board', messageOf(e));
      setRows([]);
    }
  }, [projects, addToast]);

  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => (rows ?? []).filter((r) => !series || r.project.id === series), [rows, series]);

  const publish = async ({ chapter }: Row) => {
    try {
      await api.publishChapter(chapter.id);
      addToast('success', 'Published', 'The chapter is on the reader site.');
      load();
    } catch (e) {
      addToast('error', 'Could not publish', messageOf(e));
    }
  };

  const filter = projects.length > 1 ? (
    <label className="flex flex-col text-xs font-medium text-zinc-400">
      Series
      <select value={series} onChange={(e) => setSeries(e.target.value)} className={cn(fieldClass, 'min-w-48')}>
        <option value="">All series</option>
        {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select>
    </label>
  ) : undefined;

  return (
    <main className="w-full flex-1 px-6 py-8 lg:px-8">
      <PageHeader title="Board" subtitle="Every chapter, from upload to the reader site." action={filter} />
      {!rows ? <Loading /> : rows.length === 0 ? (
        <Page><EmptyState title="No chapters yet">Upload a chapter from a series in your library, and it shows up here.</EmptyState></Page>
      ) : (
        <div className="-mx-6 overflow-x-auto px-6 pb-4 lg:-mx-8 lg:px-8">
          <div className="grid min-w-[1180px] grid-cols-5 items-start gap-4">
            {COLUMNS.map(({ stage, title, hint, empty, icon: Icon, edge }) => {
              const inColumn = shown.filter((r) => stageOf(r.chapter) === stage);
              return (
                <section key={stage} aria-labelledby={`col-${stage}`} className="flex min-h-[28rem] flex-col gap-3 rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
                  <header className={cn('flex items-center gap-2 border-b-2 px-1 pb-2', edge)}>
                    <Icon size={15} aria-hidden="true" className="text-zinc-400" />
                    <h2 id={`col-${stage}`} className="flex-1 text-sm font-semibold text-white">{title}</h2>
                    <span className="text-sm font-semibold text-zinc-400">{inColumn.length}</span>
                  </header>
                  <p className="px-1 text-xs leading-relaxed text-zinc-400">{hint}</p>
                  {inColumn.length === 0 && <p className="rounded-md border border-dashed border-zinc-800 px-3 py-6 text-center text-xs text-zinc-500">{empty}</p>}
                  <ul className="flex flex-col gap-2">
                    {inColumn.map((row) => {
                      const { project, chapter } = row;
                      const done = chapter.reviewedCount ?? 0;
                      return (
                        <li key={chapter.id} className="rounded-md border border-zinc-800 bg-surface-container-lowest p-3">
                          <div className="flex gap-3">
                            <div className="w-11 shrink-0"><Cover title={project.title} url={project.cover} className="rounded-sm" /></div>
                            <div className="min-w-0">
                              <p className="truncate text-xs text-zinc-400">{project.title}</p>
                              <h3 className="text-sm font-semibold text-white">Chapter {chapter.number}</h3>
                              <p className="mt-0.5 text-xs text-zinc-400">{chapter.pages} pages</p>
                            </div>
                          </div>
                          {(stage === 'review' || stage === 'ready') && chapter.bubbles > 0 && (
                            <div className="mt-3">
                              <p className="mb-1.5 text-xs text-zinc-400">{done} of {chapter.bubbles} lines checked</p>
                              <Progress done={done} total={chapter.bubbles} label={`Lines checked in ${project.title}, chapter ${chapter.number}`} />
                            </div>
                          )}
                          {stage !== 'queued' && stage !== 'translating' && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              <Button onClick={() => navigate(`/review/${chapter.id}`)}>{stage === 'published' ? 'Open' : 'Review'}</Button>
                              {stage === 'ready' && canPublish && <Button variant="primary" onClick={() => publish(row)}>Publish</Button>}
                              {stage === 'review' && canPublish && <Button variant="ghost" onClick={() => publish(row)}>Publish now</Button>}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
};
