import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import type { Chapter } from '../types';
import { Badge, Button, Card, Cover, EmptyState, Loading, Page, PageHeader, Progress, buttonClass, fieldClass } from './ui';

const UploadPanel: React.FC<{ series: string; nextNumber: number; onDone: () => void; onCancel?: () => void }> = ({ series, nextNumber, onDone, onCancel }) => {
  const addToast = useStore((s) => s.addToast);
  const [files, setFiles] = useState<File[]>([]);
  const [number, setNumber] = useState(nextNumber);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => setNumber(nextNumber), [nextNumber]);

  const start = async () => {
    setBusy(true);
    try {
      await api.uploadChapter({ seriesName: series, chapterNum: number, files, detectionConfidence: 0.10, nmsIou: 0.55 });
      setFiles([]);
      onDone();
    } catch (e) {
      addToast('error', 'Upload failed', (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="mb-8 p-5">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); setFiles(Array.from(e.dataTransfer.files)); }}
        className={`flex w-full flex-col items-center gap-2 rounded-md border border-dashed px-4 py-10 text-sm transition-colors ${dragging ? 'border-primary bg-primary/5' : 'border-zinc-700 hover:border-zinc-500'}`}
      >
        <Upload size={20} className="text-zinc-400" aria-hidden="true" />
        {files.length > 0
          ? <span className="text-white">{files.length} {files.length === 1 ? 'file' : 'files'} selected</span>
          : <span className="text-zinc-300">Drop pages here, or click to choose</span>}
        <span className="text-xs text-zinc-500">JPG, PNG, WEBP, ZIP or CBZ</span>
      </button>
      <input ref={input} type="file" multiple hidden aria-label="Choose pages" accept=".jpg,.jpeg,.png,.webp,.zip,.cbz"
        onChange={(e) => setFiles(Array.from(e.target.files || []))} />
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="w-28">
          <label htmlFor="chapter-number" className="text-sm text-zinc-300">Chapter</label>
          <input id="chapter-number" type="number" min={0} value={number} onChange={(e) => setNumber(Number(e.target.value))} className={fieldClass} />
        </div>
        <div className="ml-auto flex gap-2">
          {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
          <Button variant="primary" disabled={files.length === 0 || busy} onClick={start}>
            {busy ? 'Uploading…' : 'Translate chapter'}
          </Button>
        </div>
      </div>
    </Card>
  );
};

/** Latest progress message per processing chapter, streamed from the server. */
function useProgress(chapters: Chapter[], onFinished: () => void) {
  const [progress, setProgress] = useState<Record<string, string>>({});
  const ids = chapters.filter((c) => c.status === 'Processing').map((c) => c.id).join(',');
  useEffect(() => {
    if (!ids) return;
    const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const sockets = ids.split(',').map((id) => {
      const ws = new WebSocket(`${scheme}//${window.location.host}/api/chapters/${id}/status`);
      ws.onmessage = (ev) => {
        try {
          const entry = JSON.parse(ev.data);
          setProgress((p) => ({ ...p, [id]: entry.message }));
          if (entry.stage === 'done') { ws.close(); onFinished(); }
        } catch { /* ignore a malformed message */ }
      };
      return ws;
    });
    return () => sockets.forEach((s) => s.close());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);
  return progress;
}

const ChapterRow: React.FC<{ chapter: Chapter; series: string; progress?: string; canPublish: boolean; refresh: () => void }> = ({ chapter, series, progress, canPublish, refresh }) => {
  const navigate = useNavigate();
  const { addToast, showModal, setActiveChapter } = useStore();
  const processing = chapter.status === 'Processing';
  const published = chapter.status === 'Complete';

  const act = async (run: () => Promise<unknown>, done: string) => {
    try {
      await run();
      addToast('success', done);
      refresh();
    } catch (e) {
      addToast('error', 'That didn\'t work', (e as Error).message);
    }
  };

  const remove = () => showModal({
    title: `Delete chapter ${chapter.number}?`,
    message: 'Its pages and all review work will be permanently deleted.',
    confirmLabel: 'Delete chapter',
    variant: 'danger',
    onConfirm: () => act(() => api.deleteChapter(chapter.id), `Chapter ${chapter.number} deleted`),
  });

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4">
      <span aria-hidden="true" className="w-10 shrink-0 text-center font-condensed text-3xl font-semibold text-zinc-500">{chapter.number}</span>
      <div className="min-w-40 flex-1">
        <p className="text-sm font-medium text-white">Chapter {chapter.number}</p>
        <p className="text-xs text-zinc-400">
          {processing ? (progress || (chapter.queued ? 'Waiting for the chapters before it' : 'Starting…')) : `${chapter.pages} pages, ${chapter.reviewedCount ?? 0} of ${chapter.bubbles} lines reviewed`}
        </p>
        {!processing && <Progress done={chapter.reviewedCount ?? 0} total={chapter.bubbles} label={`Lines reviewed in chapter ${chapter.number}`} className="mt-2 max-w-xs" />}
      </div>
      {processing && chapter.queued && !progress
        ? <Badge>Queued</Badge>
        : processing
        ? <Badge tone="active"><Loader2 size={12} className="mr-1 inline animate-spin" aria-hidden="true" />Translating</Badge>
        : published ? <Badge tone="good">Published</Badge> : <Badge>Draft</Badge>}
      {!processing && (
        <div className="flex items-center gap-1">
          <Button onClick={() => { setActiveChapter(chapter); navigate(`/review/${chapter.id}`); }}>Review</Button>
          {canPublish && (published
            ? <>
                <Button variant="ghost" title="Send your latest edits to the reader site" onClick={() => act(() => api.publishChapter(chapter.id), 'Reader site updated')}>Publish changes</Button>
                <Button variant="ghost" onClick={() => act(() => api.unpublishChapter(chapter.id), 'Removed from the reader site')}>Unpublish</Button>
              </>
            : <Button variant="ghost" onClick={() => act(() => api.publishChapter(chapter.id), 'Published to the reader site')}>Publish</Button>)}
          <a href={`/api/chapters/${chapter.id}/export?format=cbz`} aria-label={`Download chapter ${chapter.number}`} title="Download CBZ" className={buttonClass('ghost')}>
            <Download size={15} aria-hidden="true" />
          </a>
          <a href={`/api/chapters/${chapter.id}/export?format=pdf`} aria-label={`Download chapter ${chapter.number} as PDF`} title="Download PDF" className={buttonClass('ghost')}>
            <FileText size={15} aria-hidden="true" />
          </a>
          {canPublish && !published && (
            <Button variant="ghost" aria-label={`Delete chapter ${chapter.number}`} title="Delete" onClick={remove}>
              <Trash2 size={15} aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </li>
  );
};

const SeriesDetails: React.FC<{ series: string; synopsis?: string | null; tags: string[] }> = ({ series, synopsis, tags }) => {
  const addToast = useStore((s) => s.addToast);
  const [text, setText] = useState(synopsis || '');
  const [tagText, setTagText] = useState(tags.join(', '));
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateProjectMeta(series, { synopsis: text, tags: tagText.split(',').map((t) => t.trim()).filter(Boolean) });
      addToast('success', 'Saved');
    } catch (err) {
      addToast('error', 'Could not save', (err as Error).message);
    }
  };
  return (
    <details className="mt-8">
      <summary className="cursor-pointer text-sm text-zinc-400 hover:text-white">Series details</summary>
      <form onSubmit={save} className="mt-4 max-w-xl space-y-4">
        <div>
          <label htmlFor="synopsis" className="text-sm text-zinc-300">Synopsis</label>
          <textarea id="synopsis" rows={4} value={text} onChange={(e) => setText(e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="tags" className="text-sm text-zinc-300">Tags, separated by commas</label>
          <input id="tags" value={tagText} onChange={(e) => setTagText(e.target.value)} className={fieldClass} />
        </div>
        <Button type="submit">Save details</Button>
      </form>
    </details>
  );
};

export const ProjectView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, chapters, isLoading, setActiveProject, loadChapters, loadProjects, account, showModal, addToast } = useStore();
  const project = projects.find((p) => p.id === id);
  const [adding, setAdding] = useState(false);
  const series = project?.title;
  const refresh = () => { if (series) loadChapters(series); };
  const progress = useProgress(chapters, refresh);

  useEffect(() => {
    if (project) { setActiveProject(project); loadChapters(project.title); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series]);

  if (!project) {
    return <Page>{isLoading ? <Loading /> : <EmptyState title="Series not found" action={<Link to="/" className={buttonClass()}>Back to library</Link>} />}</Page>;
  }

  const canPublish = account?.role === 'editor' || account?.role === 'admin';
  const sorted = [...chapters].sort((a, b) => a.number - b.number);
  const nextNumber = sorted.length ? sorted[sorted.length - 1].number + 1 : 1;
  const finishUpload = () => { setAdding(false); refresh(); };

  const deleteSeries = () => showModal({
    title: `Delete “${project.title}”?`,
    message: 'Every chapter and all review work in this series will be permanently deleted.',
    confirmLabel: 'Delete series',
    variant: 'danger',
    onConfirm: async () => {
      try {
        await api.deleteProject(project.title);
        await loadProjects();
        navigate('/');
      } catch (e) {
        addToast('error', 'Could not delete series', (e as Error).message);
      }
    },
  });

  return (
    <Page>
      <PageHeader
        title={project.title}
        cover={project.cover ? <Cover title={project.title} url={project.cover} /> : undefined}
        subtitle={sorted.length > 0 ? `${sorted.length} ${sorted.length === 1 ? 'chapter' : 'chapters'}, ${sorted.reduce((n, c) => n + c.pages, 0)} pages` : undefined}
        back={<Link to="/" className="inline-flex items-center gap-1 hover:text-white"><ArrowLeft size={14} aria-hidden="true" /> Library</Link>}
        action={<>
          <Link to="/glossary" className={buttonClass()}>Glossary</Link>
          {sorted.length > 0 && !adding && <Button variant="primary" onClick={() => setAdding(true)}><Plus size={16} aria-hidden="true" /> Add chapter</Button>}
        </>}
      />

      {(adding || sorted.length === 0) && (
        <UploadPanel series={project.title} nextNumber={nextNumber} onDone={finishUpload} onCancel={sorted.length ? () => setAdding(false) : undefined} />
      )}

      {sorted.length > 0 && (
        <Card>
          <ul className="divide-y divide-zinc-800">
            {sorted.map((c) => <ChapterRow key={c.id} chapter={c} series={project.title} progress={progress[c.id]} canPublish={canPublish} refresh={refresh} />)}
          </ul>
        </Card>
      )}

      <SeriesDetails key={project.id} series={project.title} synopsis={project.synopsis} tags={project.tags ?? []} />
      {canPublish && (
        <button type="button" onClick={deleteSeries} className="mt-6 block text-sm text-zinc-500 hover:text-red-400">Delete series</button>
      )}
    </Page>
  );
};
