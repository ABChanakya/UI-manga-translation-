import React, { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useStore } from '../lib/store';
import { Logo } from './ui';

/** Only same-site paths: `next` comes from the URL, so it must not send people elsewhere. */
function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
}

export const LoginView: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const account = useStore((s) => s.account);
  const signIn = useStore((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const next = safeNext(params.get('next'));

  if (account) return <Navigate to={next} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
      navigate(next, { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-surface-container-lowest px-5">
      <form onSubmit={submit} className="w-full max-w-sm" aria-labelledby="login-title">
        <p className="text-2xl font-black tracking-tight text-white">
          <Logo size="lg" />
        </p>
        <h1 id="login-title" className="mt-8 text-lg font-bold text-white">Sign in</h1>
        <p className="mt-1 text-sm text-zinc-400">Use the account you were invited with.</p>

        <label htmlFor="email" className="mt-8 block text-sm font-medium text-zinc-300">Email</label>
        <input
          id="email" type="email" required autoFocus autoComplete="username"
          value={email} onChange={(e) => setEmail(e.target.value)}
          className="mt-2 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />

        <label htmlFor="password" className="mt-5 block text-sm font-medium text-zinc-300">Password</label>
        <input
          id="password" type="password" required autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)}
          className="mt-2 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />

        {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}

        <button
          type="submit" disabled={busy}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 font-semibold text-on-primary transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
        >
          <LogIn size={16} aria-hidden="true" />
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="mt-4 text-center text-xs text-zinc-500">Forgot your password? Ask an admin for a new link.</p>
      </form>
    </main>
  );
};
