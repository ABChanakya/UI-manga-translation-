import React from 'react';
import { PenTool } from 'lucide-react';
import { Button } from './ui';
import type { Bubble } from '../types';

/** What the lettering specialist (trained on the official English edition of a series)
 *  would do with this line, in words; and the switch for leaving it in Japanese. */
export const LetteringHint: React.FC<{
  bubble: Bubble;
  boxNumber: (id: number) => number | null;     // a line's box number on this page, 1-based
  onKeepJapanese: (keep: boolean) => void;
}> = ({ bubble, boxNumber, onKeepJapanese }) => {
  const plan = bubble.plan;
  const lines: string[] = [];
  if (plan) {
    if (plan.action === 'keep_japanese') lines.push('The official edition would leave this line in Japanese.');
    if (plan.action === 'moved') lines.push('The official edition would move the English to another spot on the page.');
    if (plan.action === 'split') lines.push(`The official edition would split the English into ${Math.max(2, plan.boxes.length)} captions.`);
    if (plan.action === 'merged') {
      const other = plan.with_bubble ? boxNumber(plan.with_bubble) : null;
      lines.push(other ? `The official edition would put this line in one caption with box ${other}.`
                       : 'The official edition would put this line and its neighbour in one caption.');
    }
    if (plan.action !== 'keep_japanese' && typeof plan.size === 'number') {
      if (plan.size >= 1.3) lines.push(`Text larger than normal dialogue (${plan.size.toFixed(1)}×).`);
      else if (plan.size <= 0.75) lines.push(`Text smaller than normal dialogue (${plan.size.toFixed(1)}×).`);
    }
  }
  if (!lines.length && !bubble.keepJapanese) return null;

  return (
    <section aria-labelledby="hint-title" className="rounded-md border border-sky-500/30 bg-sky-500/5 p-3 text-sm">
      <h3 id="hint-title" className="flex items-center gap-1.5 font-medium text-sky-200">
        <PenTool size={14} aria-hidden="true" />Lettering suggestion
      </h3>
      {bubble.keepJapanese && <p className="mt-1.5 text-zinc-200">Left in Japanese: not erased, not lettered.</p>}
      {lines.map((line) => <p key={line} className="mt-1.5 text-zinc-300">{line}</p>)}
      {(plan?.action === 'moved' || plan?.action === 'split' || plan?.action === 'merged') && (
        <p className="mt-1.5 text-xs text-zinc-500">Utsushi doesn't move or combine captions yet; do it by hand if it reads better.</p>
      )}
      <div className="mt-2.5">
        {bubble.keepJapanese
          ? <Button variant="secondary" onClick={() => onKeepJapanese(false)}>Letter it in English</Button>
          : plan?.action === 'keep_japanese' && <Button variant="secondary" onClick={() => onKeepJapanese(true)}>Keep the Japanese</Button>}
      </div>
    </section>
  );
};
