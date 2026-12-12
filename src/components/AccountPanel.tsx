import React, { useCallback, useEffect, useState } from 'react';
import { Copy, UserPlus } from 'lucide-react';
import { api, type Account, type TeamMember } from '../lib/api';
import { useStore } from '../lib/store';

const ROLES: Account['role'][] = ['reader', 'translator', 'editor', 'admin'];
const FIELD = 'mt-1.5 w-full rounded-md border border-neutral-800 bg-[#0a0a0a] px-3 py-2 text-sm text-white outline-none focus:border-[#e8283c]';
const BUTTON = 'rounded-md bg-[#e8283c] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60';

const ChangePassword: React.FC = () => {
  const addToast = useStore((s) => s.addToast);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.changePassword(current, next);
      setCurrent('');
      setNext('');
      addToast('success', 'Password changed', 'Other devices have been signed out.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <div>
        <label htmlFor="current-password" className="text-xs font-medium text-neutral-400">Current password</label>
        <input id="current-password" type="password" required autoComplete="current-password" value={current}
          onChange={(e) => setCurrent(e.target.value)} className={FIELD} />
      </div>
      <div>
        <label htmlFor="changed-password" className="text-xs font-medium text-neutral-400">New password (10+ characters)</label>
        <input id="changed-password" type="password" required minLength={10} autoComplete="new-password" value={next}
          onChange={(e) => setNext(e.target.value)} className={FIELD} />
      </div>
      <button type="submit" disabled={busy} className={BUTTON}>{busy ? 'Saving…' : 'Change password'}</button>
      {error && <p role="alert" className="text-sm text-red-400 sm:col-span-3">{error}</p>}
    </form>
  );
};

const Team: React.FC<{ me: Account }> = ({ me }) => {
  const addToast = useStore((s) => s.addToast);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Account['role']>('translator');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    api.listMembers().then(setMembers).catch((e) => setError(e.message));
  }, []);
  useEffect(refresh, [refresh]);

  const makeLink = async (address: string, chosenRole: Account['role']) => {
    setError(null);
    try {
      const { path } = await api.invite(address, chosenRole);
      setLink(`${window.location.origin}${path}`);
      setEmail('');
      refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const update = async (id: number, change: { role?: string; is_disabled?: boolean }) => {
    try {
      await api.updateMember(id, change);
      refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); makeLink(email, role); }} className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <div>
          <label htmlFor="invite-email" className="text-xs font-medium text-neutral-400">Email</label>
          <input id="invite-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD} />
        </div>
        <div>
          <label htmlFor="invite-role" className="text-xs font-medium text-neutral-400">Role</label>
          <select id="invite-role" value={role} onChange={(e) => setRole(e.target.value as Account['role'])} className={FIELD}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <button type="submit" className={`${BUTTON} flex items-center gap-2`}>
          <UserPlus size={14} aria-hidden="true" /> Create invite link
        </button>
      </form>

      {link && (
        <div className="rounded-md border border-neutral-800 bg-[#0a0a0a] p-3">
          <p className="text-xs text-neutral-400">Send this link. It works once and expires in 24 hours.</p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 truncate text-xs text-white">{link}</code>
            <button type="button" aria-label="Copy link" className="p-1.5 text-neutral-400 hover:text-white"
              onClick={() => navigator.clipboard.writeText(link).then(() => addToast('success', 'Link copied'))}>
              <Copy size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-neutral-500">
            <tr><th className="py-2 pr-4 font-medium">Email</th><th className="py-2 pr-4 font-medium">Role</th><th className="py-2 pr-4 font-medium">Status</th><th className="py-2 font-medium"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-t border-neutral-900 text-neutral-300">
                <td className="py-2 pr-4">{m.email}</td>
                <td className="py-2 pr-4">
                  {m.id === me.id ? m.role : (
                    <select aria-label={`Role for ${m.email}`} value={m.role} onChange={(e) => update(m.id, { role: e.target.value })}
                      className="rounded border border-neutral-800 bg-[#0a0a0a] px-2 py-1 text-xs text-white">
                      {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  )}
                </td>
                <td className="py-2 pr-4 text-xs">{m.is_disabled ? 'Disabled' : m.has_password ? 'Active' : 'Invited'}</td>
                <td className="py-2 text-right text-xs">
                  {m.id !== me.id && (
                    <span className="flex justify-end gap-3">
                      <button type="button" className="text-neutral-400 hover:text-white" onClick={() => makeLink(m.email || '', m.role)}>New password link</button>
                      <button type="button" className="text-neutral-400 hover:text-white" onClick={() => update(m.id, { is_disabled: !m.is_disabled })}>
                        {m.is_disabled ? 'Enable' : 'Disable'}
                      </button>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AccountPanel: React.FC = () => {
  const account = useStore((s) => s.account);
  if (!account) return null;
  return (
    <div className="space-y-6 mb-8">
      <section aria-labelledby="account-heading" className="rounded-sm border border-neutral-900 bg-[#0d0d0d] p-5">
        <h2 id="account-heading" className="text-sm font-bold text-white">Your account</h2>
        <p className="mt-1 mb-4 text-xs text-neutral-500">{account.email} · {account.role}</p>
        <ChangePassword />
      </section>
      {account.role === 'admin' && (
        <section aria-labelledby="team-heading" className="rounded-sm border border-neutral-900 bg-[#0d0d0d] p-5">
          <h2 id="team-heading" className="mb-4 text-sm font-bold text-white">Team</h2>
          <Team me={account} />
        </section>
      )}
    </div>
  );
};
