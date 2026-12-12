/** Lines the system is unsure about, worst first. */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useStore } from '../lib/store';
import { api, messageOf, type ReviewItemRaw } from '../lib/api';
import { Button, EmptyState, Loading, Page, PageHeader } from './ui';

const FILTERS = [['', 'All'], ['detector', 'Boxes'], ['inpainter', 'Erasing']] as const;

const REASONS: Record<string, string> = {
  low_detection_confidence: 'This box may be wrong',
  low_ocr_confidence: 'The text may be misread',
  poor_inpaint_quality: 'The erasing may look rough',
};

const reasonText = (item: ReviewItemRaw) =>
  (item.reason ?? '').split(',').map((r) => REASONS[r.trim()]).filter(Boolean).join(' · ') || 'Worth a look';

const where = (item: ReviewItemRaw) =>
  [item.series_name, item.page_num && `page ${item.page_num}`].filter(Boolean).join(', ');

export const ReviewQueueView: React.FC = () => {
  const navigate = useNavigate();
  const addToast = useStore((s) => s.addToast);
  const [filter, setFilter] = useState('');
  const [items, setItems] = useState<ReviewItemRaw[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [imageSize, setImageSize] = useState<{ w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setItems(null);
    api.listReviewQueue({ model_kind: filter || undefined, limit: 100 }).then((list) => {
      setItems(list);
      setSelectedId(list[0]?.id ?? null);
    }).catch((e) => {
      addToast('error', 'Could not load the queue', messageOf(e));
      setItems([]);
    });
  }, [filter, addToast]);
  useEffect(() => { load(); }, [load]);

  const selected = items?.find((i) => i.id === selectedId) ?? null;

  /** Run an action, then move on to the next item. */
  const finish = async (run: () => Promise<unknown>, gone: (i: ReviewItemRaw) => boolean, title: string) => {
    setBusy(true);
    try {
      await run();
      const remaining = (items ?? []).filter((i) => !gone(i));
      setItems(remaining);
      setSelectedId(remaining[0]?.id ?? null);
    } catch (e) {
      addToast('error', title, messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const resolve = (item: ReviewItemRaw, status: 'corrected' | 'dismissed') =>
    finish(() => api.resolveReviewItem(item.id, status), (i) => i.id === item.id, 'Could not save');

  // Removing the box is what teaches the detector: once the page is done, this area
  // counts as "not text". Dismissing would keep it as a correct label.
  const removeBox = (item: ReviewItemRaw) =>
    finish(() => api.deleteBubble(String(item.bubble_id)), (i) => i.bubble_id === item.bubble_id, 'Could not remove the box');

  const isBox = selected?.model_kind === 'detector';

  return (
    <Page wide>
      <PageHeader title="Review queue" subtitle={items ? `${items.length} to check` : undefined} />
      <div role="group" aria-label="Show" className="mb-5 flex gap-1">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
            className={cn('rounded-md px-3 py-1.5 text-sm', filter === value ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-white')}>
            {label}
          </button>
        ))}
      </div>

      {!items ? <Loading /> : items.length === 0 ? (
        <EmptyState title="Nothing to check">New items appear here after a chapter is translated.</EmptyState>
      ) : (
        <div className="grid gap-6 md:grid-cols-[20rem_1fr]">
          <ul className="max-h-[75vh] space-y-1 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" aria-current={item.id === selectedId} onClick={() => setSelectedId(item.id)}
                  className={cn('w-full rounded-md px-3 py-2.5 text-left text-sm', item.id === selectedId ? 'bg-zinc-800 shadow-[inset_3px_0_0_var(--color-primary)]' : 'hover:bg-zinc-900')}>
                  <span className="block text-white">{reasonText(item)}</span>
                  <span className="block truncate text-zinc-400">{where(item)}</span>
                </button>
              </li>
            ))}
          </ul>

          {selected && (
            <section aria-label="Selected item" className="min-w-0">
              <div className="mb-4 flex flex-wrap gap-2">
                {selected.chapter_id && (
                  <Button variant="primary" onClick={() => navigate(`/review/${selected.chapter_id}?page=${selected.page_id}${selected.bubble_id ? `&box=${selected.bubble_id}` : ''}`)}>
                    Open in editor
                  </Button>
                )}
                <Button disabled={busy} onClick={() => resolve(selected, 'corrected')}>{isBox ? 'Box is correct' : 'Looks fine'}</Button>
                {isBox && selected.bubble_id
                  ? <Button disabled={busy} onClick={() => removeBox(selected)}>Not text, remove box</Button>
                  : <Button variant="ghost" disabled={busy} onClick={() => resolve(selected, 'dismissed')}>Dismiss</Button>}
              </div>
              {selected.page_id && (
                <div className="relative w-fit max-w-full">
                  <img
                    key={selected.page_id}
                    src={api.imageUrl(selected.page_id, 'original')}
                    alt={`Page ${selected.page_num ?? ''}`}
                    className="block max-h-[70vh] w-auto max-w-full"
                    onLoad={(e) => setImageSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
                  />
                  {selected.bbox && imageSize && (
                    <div className="pointer-events-none absolute border-2 border-primary bg-primary/10" style={{
                      left: `${selected.bbox[0] / imageSize.w * 100}%`,
                      top: `${selected.bbox[1] / imageSize.h * 100}%`,
                      width: `${(selected.bbox[2] - selected.bbox[0]) / imageSize.w * 100}%`,
                      height: `${(selected.bbox[3] - selected.bbox[1]) / imageSize.h * 100}%`,
                    }} />
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </Page>
  );
};
