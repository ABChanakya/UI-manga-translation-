/** Try one line in each translation engine and record which reads better. */
import React, { useEffect, useState } from 'react';
import { useStore } from '../lib/store';
import { api, messageOf } from '../lib/api';
import { Button, Card, Loading, Page, PageHeader, fieldClass } from './ui';

type Result = { engine: string; text: string; error: string | null };

export const ABHarnessView: React.FC = () => {
  const addToast = useStore((s) => s.addToast);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [tally, setTally] = useState<Record<string, number>>({});

  useEffect(() => { api.getEngineVoteTally().then(setTally).catch(() => setTally({})); }, []);

  const compare = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setChosen(null);
    setResults([]);
    try {
      setResults(await api.compareEngines(text));
    } catch (err) {
      addToast('error', 'Could not compare', messageOf(err));
    } finally {
      setBusy(false);
    }
  };

  const vote = async (result: Result) => {
    try {
      await api.recordEngineVote({ engine: result.engine, text: result.text, chosen: true });
      setChosen(result.engine);
      setTally((t) => ({ ...t, [result.engine]: (t[result.engine] ?? 0) + 1 }));
    } catch (err) {
      addToast('error', 'Could not save your choice', messageOf(err));
    }
  };

  const votes = Object.entries(tally);

  return (
    <Page>
      <PageHeader title="Compare engines" subtitle="Paste a Japanese line and see how each engine translates it." />
      <form onSubmit={compare} className="space-y-3">
        <label className="block text-sm text-zinc-300">Japanese
          <textarea required rows={3} maxLength={2000} className={fieldClass} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <Button type="submit" variant="primary" disabled={busy}>Compare</Button>
      </form>

      {busy && <div className="mt-6"><Loading label="Translating…" /></div>}
      {results.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {results.map((result) => (
            <Card key={result.engine} className="p-5">
              <h2 className="text-sm font-medium text-zinc-400">{result.engine}</h2>
              <p className="mt-2 min-h-12 text-white">{result.error ?? result.text}</p>
              {!result.error && (
                <Button className="mt-4" variant={chosen === result.engine ? 'primary' : 'secondary'} disabled={chosen !== null} onClick={() => vote(result)}>
                  {chosen === result.engine ? 'Chosen' : 'This one is better'}
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      {votes.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 text-sm font-medium text-zinc-300">Your choices so far</h2>
          <ul className="text-sm text-zinc-400">
            {votes.map(([engine, count]) => <li key={engine}>{engine}: {count}</li>)}
          </ul>
        </section>
      )}
    </Page>
  );
};
