import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useStore } from '../lib/store';
import { Logo } from './ui';

const MIN_LENGTH = 10;
const FIELD = 'mt-2 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary';

export const SetPasswordView: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const setPasswordWithLink = useStore((s) => s.setPasswordWithLink);
  const [token] = useState(() => params.get('token') || '');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Keep the one-time token out of browser history once it has been read.
  useEffect(() => {
    window.history.replaceState(null, '', '/set-password');
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < MIN_LENGTH) return setError(`Use at least ${MIN_LENGTH} characters.`);
    if (password !== repeat) return setError('The two passwords do not match.');
    setBusy(true);
    setError(null);
    try {
      await setPasswordWithLink(token, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-surface-container-lowest px-5">
      {token ? (
        <form onSubmit={submit} className="w-full max-w-sm" aria-labelledby="set-title">
          <p className="text-2xl font-black tracking-tight text-white"><Logo size="lg" /></p>
          <h1 id="set-title" className="mt-8 text-lg font-bold text-white">Set your password</h1>
          <p className="mt-1 text-sm text-zinc-400">At least {MIN_LENGTH} characters. You'll be signed in afterwards.</p>

          <label htmlFor="new-password" className="mt-8 block text-sm font-medium text-zinc-300">New password</label>
          <input id="new-password" type="password" required autoFocus autoComplete="new-password"
            value={password} onChange={(e) => setPassword(e.target.value)} className={FIELD} />

          <label htmlFor="repeat-password" className="mt-5 block text-sm font-medium text-zinc-300">Repeat password</label>
          <input id="repeat-password" type="password" required autoComplete="new-password"
            value={repeat} onChange={(e) => setRepeat(e.target.value)} className={FIELD} />

          {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}

          <button type="submit" disabled={busy}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 font-semibold text-on-primary transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60">
            <KeyRound size={16} aria-hidden="true" />
            {busy ? 'Saving…' : 'Save password'}
          </button>
        </form>
      ) : (
        <div className="w-full max-w-sm">
          <h1 className="text-lg font-bold text-white">This link isn't valid</h1>
          <p className="mt-2 text-sm text-zinc-400">Ask an admin for a new link.</p>
          <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">Back to sign in</Link>
        </div>
      )}
    </main>
  );
};
