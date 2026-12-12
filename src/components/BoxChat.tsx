/** Talk to the translator about the selected box; any wording it suggests can be used in one click. */
import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, Send } from 'lucide-react';
import { api, messageOf, type ChatTurn } from '../lib/api';
import { useStore } from '../lib/store';
import { Button, fieldClass } from './ui';

const SUGGESTION = '»';
const QUICK = ['Other options', 'More natural', 'Shorter', 'More in character'];

// A label the model sometimes adds after a wording: "(Casual/flowy)". Same rule as src/api/chat.py.
const LABEL = /\s+\((?:[A-Z][\w ,/'-]*)\)$/;

/** **bold** as the model writes it; nothing else of Markdown. */
const Inline: React.FC<{ text: string }> = ({ text }) => (
  <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="text-zinc-100">{part}</strong> : part))}</>
);

/** A reply's text, with each suggested wording as its own line and a "Use" button. */
const Reply: React.FC<{ text: string; onUse: (text: string) => void }> = ({ text, onUse }) => (
  <div className="space-y-1.5">
    {text.split('\n').map((line, i) => {
      const t = line.trim();
      if (!t.startsWith(SUGGESTION)) return t ? <p key={i}><Inline text={t.replace(/^#+\s*/, '')} /></p> : null;
      const wording = t.slice(SUGGESTION.length).trim().replace(LABEL, '').trim().replace(/^["“]|["”]$/g, '');
      return (
        <div key={i} className="flex items-start gap-2 rounded-md border border-zinc-700 bg-zinc-900 p-2">
          <span className="flex-1 text-zinc-100">{wording}</span>
          <Button variant="secondary" className="h-7 shrink-0 px-2 text-xs" onClick={() => onUse(wording)}
            aria-label={`Use: ${wording}`}>
            <Check size={13} aria-hidden="true" />Use
          </Button>
        </div>
      );
    })}
  </div>
);

export const BoxChat: React.FC<{ bubbleId: string; onUse: (text: string) => void }> = ({ bubbleId, onUse }) => {
  const addToast = useStore((s) => s.addToast);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    setTurns([]);
    api.getBubbleChat(bubbleId).then((r) => { if (current) setTurns(r.turns); }).catch(() => {});
    return () => { current = false; };
  }, [bubbleId]);

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [turns, sending]);

  const send = async (message: string) => {
    const text = message.trim();
    if (!text || sending) return;
    setSending(true);
    setTurns((t) => [...t, { role: 'user', content: text, at: '' }]);
    setDraft('');
    try {
      setTurns((await api.sendBubbleChat(bubbleId, text)).turns);
    } catch (e) {
      setTurns((t) => t.slice(0, -1));
      setDraft(text);
      addToast('error', 'The translator could not answer', messageOf(e));
    } finally {
      setSending(false);
    }
  };

  const clear = async () => {
    try { setTurns((await api.clearBubbleChat(bubbleId)).turns); }
    catch (e) { addToast('error', 'Could not clear the chat', messageOf(e)); }
  };

  return (
    <section aria-label="Ask the translator" className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm text-zinc-300">Ask the translator</h3>
        {turns.length > 0 && (
          <button type="button" onClick={clear} className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300">
            <Eraser size={12} aria-hidden="true" />Clear
          </button>
        )}
      </div>
      {turns.length > 0 && (
        <div data-testid="chat-log" className="max-h-80 space-y-2 overflow-y-auto text-sm">
          {turns.map((turn, i) => (
            <div key={i} className={turn.role === 'user'
              ? 'ml-6 rounded-lg bg-primary/20 px-3 py-2 text-zinc-100'
              : 'mr-2 rounded-lg bg-zinc-800 px-3 py-2 text-zinc-300'}>
              {turn.role === 'assistant' ? <Reply text={turn.content} onUse={onUse} /> : turn.content}
            </div>
          ))}
          {sending && <p className="mr-2 rounded-lg bg-zinc-800 px-3 py-2 text-zinc-500">Thinking…</p>}
          <div ref={end} />
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {QUICK.map((q) => (
          <button key={q} type="button" disabled={sending} onClick={() => send(q)}
            className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-50">
            {q}
          </button>
        ))}
      </div>
      <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        <textarea
          aria-label="Message to the translator" rows={2} className={fieldClass} value={draft}
          placeholder="e.g. She's being sarcastic here"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft); } }}
        />
        <Button type="submit" variant="primary" disabled={sending || !draft.trim()} aria-label="Send">
          <Send size={15} aria-hidden="true" />
        </Button>
      </form>
    </section>
  );
};
