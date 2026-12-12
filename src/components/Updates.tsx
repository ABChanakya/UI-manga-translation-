/** App updates (src/updater.py): a banner when one is ready, and the Updates section of Setup.
 *  A small update installs and restarts the app; the page waits and reloads itself. A bigger one
 *  (a new program) is a download link for this computer. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Loader2, RotateCw } from 'lucide-react';
import { api, messageOf, type UpdateState } from '../lib/api';

const quiet = 'inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-3 py-1.5 text-sm text-zinc-100 hover:bg-zinc-800 disabled:opacity-50';
const mb = (bytes: number) => `${Math.max(0.1, bytes / 1e6).toFixed(1)} MB`;

/** Wait for the app to come back as `version` (or any answer after a while), then reload the page. */
async function waitForRestart(version: string | null): Promise<boolean> {
  await new Promise((r) => setTimeout(r, 2000));
  const until = Date.now() + 120_000;
  while (Date.now() < until) {
    try {
      const u = await api.getUpdate();
      if (!version || u.current === version) { window.location.reload(); return true; }
    } catch { /* still starting */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

function useUpdater() {
  const [state, setState] = useState<UpdateState | null>(null);
  const [phase, setPhase] = useState<'idle' | 'installing' | 'restarting' | 'stuck'>('idle');
  const [error, setError] = useState('');
  const live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);

  const check = useCallback((force = false) => api.getUpdate(force).then((u) => { if (live.current) setState(u); return u; }), []);

  const restart = useCallback(async (version: string | null) => {
    setPhase('restarting');
    await api.restartApp();
    if (!await waitForRestart(version) && live.current) setPhase('stuck');
  }, []);

  const install = useCallback(async () => {
    setError('');
    setPhase('installing');
    try {
      let u = await api.installUpdate();
      while (u.installing) {
        if (live.current) setState((s) => (s ? { ...s, ...u } : s));
        await new Promise((r) => setTimeout(r, 700));
        u = await api.getUpdate();
      }
      if (u.install_error) throw new Error(u.install_error);
      await restart(u.ready || state?.latest || null);
    } catch (e) {
      if (live.current) { setError(messageOf(e)); setPhase('idle'); }
    }
  }, [restart, state?.latest]);

  const undo = useCallback(async () => {
    setError('');
    try {
      await api.undoUpdate();
      await restart(null);
    } catch (e) { setError(messageOf(e)); }
  }, [restart]);

  return { state, phase, error, check, install, undo };
}

const Progress: React.FC<{ state: UpdateState }> = ({ state }) => {
  const pct = state.total_bytes ? Math.min(100, Math.round(state.done_bytes / state.total_bytes * 100)) : 0;
  return (
    <span className="ml-2 inline-flex items-center gap-2 align-middle">
      <span className="inline-block h-1.5 w-28 overflow-hidden rounded bg-zinc-800" role="progressbar" aria-label="Update download"
        aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span className="block h-full bg-primary" style={{ width: `${pct}%` }} />
      </span>
      {pct}%
    </span>
  );
};

/** The strip across the top of the Studio when an update is ready. */
export const UpdateBanner: React.FC = () => {
  const { state, phase, error, check, install } = useUpdater();
  const [hidden, setHidden] = useState(false);
  useEffect(() => { check().catch(() => undefined); }, [check]);
  if (!state || hidden || state.kind === 'none') return null;
  return (
    <p role="status" data-testid="update-banner" className="bg-primary/15 px-4 py-2 text-center text-sm text-zinc-100">
      {phase === 'restarting' ? (
        <><Loader2 size={14} className="mr-1.5 inline animate-spin" aria-hidden="true" />Restarting into version {state.latest}… the page reloads by itself.</>
      ) : phase === 'stuck' ? (
        <>The update is installed. If the page doesn't come back, close the app and open it again.</>
      ) : state.kind === 'patch' ? (
        <>
          Version {state.latest} is ready{state.notes ? `: ${state.notes.split('\n')[0]}` : '.'}{' '}
          {phase === 'installing' ? <>Downloading<Progress state={state} /></> : (
            <button type="button" className="ml-1 font-semibold underline" onClick={install}>
              Install and restart ({mb(state.size)})
            </button>
          )}
          {error && <span role="alert" className="ml-2 text-red-300">{error}</span>}
        </>
      ) : (
        <>
          Version {state.latest} is out. It's a bigger update: download the new app and open it as the first time
          (your library stays).{' '}
          {state.download && <a href={state.download} target="_blank" rel="noreferrer" className="font-semibold underline">Download for this computer</a>}
        </>
      )}
      {phase === 'idle' && (
        <button type="button" aria-label="Hide" className="ml-3 text-zinc-400 hover:text-white" onClick={() => setHidden(true)}>×</button>
      )}
    </p>
  );
};

/** Setup's "Updates" section: the version running, checking now, and going back. */
export const UpdatesPanel: React.FC<{ version: string }> = ({ version }) => {
  const { state, phase, error, check, install, undo } = useUpdater();
  const [checking, setChecking] = useState(false);
  useEffect(() => { check().catch(() => undefined); }, [check]);
  const checkNow = async () => {
    setChecking(true);
    try { await check(true); } catch { /* shown below */ }
    setChecking(false);
  };
  return (
    <section className="mt-6 rounded-lg border border-zinc-800 p-5 text-sm text-zinc-300" data-testid="updates-panel" aria-labelledby="updates-title">
      <h2 id="updates-title" className="text-base font-semibold text-white">Updates</h2>
      <p className="mt-2">This is version {state?.current ?? version}{state?.patched ? ' (an installed update)' : ''}.</p>
      {state && !state.enabled && <p className="mt-1 text-zinc-500">Updates are not set up for this copy yet.</p>}
      {state?.enabled && state.kind === 'none' && !state.error && <p className="mt-1 text-zinc-500">It is up to date.</p>}
      {state?.error && <p className="mt-1 text-amber-200">{state.error}</p>}
      {state?.kind === 'patch' && (
        <p className="mt-1">Version {state.latest} is ready ({mb(state.size)}).{state.notes && <span className="block whitespace-pre-line text-zinc-400">{state.notes}</span>}</p>
      )}
      {state?.kind === 'download' && (
        <p className="mt-1">Version {state.latest} is out and needs a new download.{' '}
          {state.download && <a className="font-semibold text-primary hover:underline" href={state.download} target="_blank" rel="noreferrer">Download for this computer</a>}</p>
      )}
      {error && <p role="alert" className="mt-2 text-red-300">{error}</p>}
      {phase === 'restarting' && <p className="mt-2"><Loader2 size={14} className="mr-1.5 inline animate-spin" aria-hidden="true" />Restarting… the page reloads by itself.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={quiet} onClick={checkNow} disabled={checking || phase !== 'idle' || !state?.enabled}>
          {checking ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <RotateCw size={14} aria-hidden="true" />}Check now
        </button>
        {state?.kind === 'patch' && (
          <button type="button" className={quiet} onClick={install} disabled={phase !== 'idle'}>
            <Download size={14} aria-hidden="true" />{phase === 'installing' ? 'Installing…' : 'Install and restart'}
          </button>
        )}
        {state?.patched && (
          <button type="button" className={quiet} onClick={undo} disabled={phase !== 'idle'}>Undo the last update</button>
        )}
      </div>
    </section>
  );
};
