/** Messages from the system: chapters finished, pages that need attention. */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../lib/store';
import { api, messageOf, type NotificationRaw } from '../lib/api';
import { Button, Card, EmptyState, Loading, Page, PageHeader } from './ui';

export const NotificationsView: React.FC = () => {
  const navigate = useNavigate();
  const addToast = useStore((s) => s.addToast);
  const [list, setList] = useState<NotificationRaw[] | null>(null);

  const load = useCallback(() => {
    api.listNotifications(false, 100).then(setList).catch((e) => {
      addToast('error', 'Could not load your inbox', messageOf(e));
      setList([]);
    });
  }, [addToast]);
  useEffect(() => { load(); }, [load]);

  const open = async (item: NotificationRaw) => {
    if (!item.read) await api.markNotificationRead(item.id).catch(() => undefined);
    if (item.chapter_id) navigate(`/review/${item.chapter_id}`);
    else load();
  };

  const remove = async (id: number) => {
    await api.deleteNotification(id).catch((e) => addToast('error', 'Could not remove it', messageOf(e)));
    load();
  };

  const unread = list?.some((n) => !n.read);

  return (
    <Page>
      <PageHeader title="Inbox" action={unread && (
        <Button onClick={() => api.markAllNotificationsRead().then(load)}>Mark all as read</Button>
      )} />
      {!list ? <Loading /> : list.length === 0 ? (
        <EmptyState title="Nothing here yet">You'll hear here when a chapter finishes or a page needs attention.</EmptyState>
      ) : (
        <ul className="space-y-2">
          {list.map((item) => (
            <li key={item.id}>
              <Card className="flex items-start gap-2 p-1">
                <button type="button" onClick={() => open(item)} className="min-w-0 flex-1 rounded-md p-3 text-left hover:bg-zinc-800/60">
                  <p className={cn('text-sm', item.read ? 'text-zinc-400' : 'font-medium text-white')}>{item.title}</p>
                  {item.body && <p className="mt-0.5 text-sm text-zinc-400">{item.body}</p>}
                </button>
                <Button variant="ghost" aria-label={`Remove ${item.title}`} onClick={() => remove(item.id)}><X size={14} aria-hidden="true" /></Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
};
