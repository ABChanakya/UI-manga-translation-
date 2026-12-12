/** Where every chapter stands, across all series. */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { api, messageOf } from '../lib/api';
import { Badge, Button, Card, EmptyState, Loading, Page, PageHeader, Progress } from './ui';
import type { Chapter, Project } from '../types';

type Row = { project: Project; chapter: Chapter };

const COLUMNS: { status: Chapter['status']; title: string; empty: string }[] = [
  { status: 'Processing', title: 'Translating', empty: 'Nothing is being translated.' },
  { status: 'In Progress', title: 'In review', empty: 'No chapter is waiting for review.' },
  { status: 'Complete', title: 'Published', empty: 'Nothing is on the reader site yet.' },
];

export const KanbanView: React.FC = () => {
  const navigate = useNavigate();
  const projects = useStore((s) => s.projects);
  const account = useStore((s) => s.account);
  const addToast = useStore((s) => s.addToast);
  const canPublish = account?.role === 'editor' || account?.role === 'admin';
  const [rows, setRows] = useState<Row[] | null>(null);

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

  const publish = async ({ chapter }: Row) => {
    try {
      await api.publishChapter(chapter.id);
      addToast('success', 'Published to the reader site');
      load();
    } catch (e) {
      addToast('error', 'Could not publish', messageOf(e));
    }
  };

  return (
    <Page wide>
      <PageHeader title="Board" subtitle="Where every chapter stands." />
      {!rows ? <Loading /> : rows.length === 0 ? (
        <EmptyState title="No chapters yet">Upload a chapter from a series in your library.</EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {COLUMNS.map(({ status, title, empty }) => {
            const inColumn = rows.filter((r) => r.chapter.status === status);
            return (
              <section key={status} aria-label={title} className="self-start rounded-xl bg-zinc-900/40 p-3">
                <h2 className="mb-3 flex items-center justify-between px-1 text-sm font-medium text-zinc-200">
                  {title} <Badge>{inColumn.length}</Badge>
                </h2>
                {inColumn.length === 0 && <p className="px-1 pb-2 text-sm text-zinc-500">{empty}</p>}
                <ul className="space-y-2">
                  {inColumn.map((row) => (
                    <li key={row.chapter.id}>
                      <Card className="p-3">
                        <p className="truncate text-sm font-medium text-white">{row.project.title}</p>
                        <p className="mt-0.5 text-xs text-zinc-400">Chapter {row.chapter.number}, {row.chapter.pages} pages</p>
                        {status !== 'Processing' && (
                          <>
                            {row.chapter.bubbles > 0 && (
                              <p className="mt-2 text-xs text-zinc-400">{row.chapter.reviewedCount ?? 0} of {row.chapter.bubbles} lines reviewed</p>
                            )}
                            <Progress done={row.chapter.reviewedCount ?? 0} total={row.chapter.bubbles} className="mt-1.5"
                              label={`Lines reviewed in ${row.project.title}, chapter ${row.chapter.number}`} />
                            <div className="mt-3 flex gap-1">
                              <Button onClick={() => navigate(`/review/${row.chapter.id}`)}>Review</Button>
                              {status === 'In Progress' && canPublish && <Button variant="ghost" onClick={() => publish(row)}>Publish</Button>}
                            </div>
                          </>
                        )}
                      </Card>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </Page>
  );
};
