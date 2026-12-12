/** First start of the installed app, and later its settings: get the models, choose a translator. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Download, Loader2 } from 'lucide-react';
import { api, messageOf, type SetupStatus } from '../lib/api';
import { UpdatesPanel } from './Updates';
import { Logo } from './ui';

const field = 'mt-2 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary';
const button = 'inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary hover:opacity-90 disabled:opacity-50';
const quiet = 'inline-flex items-center gap-2 rounded-md border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:border-zinc-500 disabled:opacity-50';

const PRESETS: { name: string; base_url: string; model: string; vision: boolean; note: string }[] = [
  { name: 'OpenRouter', base_url: 'https://openrouter.ai/api', model: 'google/gemma-4-27b-it', vision: true, note: 'One key, many models. Paid per use.' },
  { name: 'Ollama on this computer', base_url: 'http://127.0.0.1:11434', model: 'gemma4', vision: true, note: 'Free and private. Needs Ollama installed and a model pulled.' },
  { name: 'Another service', base_url: '', model: '', vision: false, note: 'Any service that speaks the OpenAI chat format.' },
];

const Step: React.FC<{ n: number; title: string; done: boolean; children: React.ReactNode }> = ({ n, title, done, children }) => (
  <section aria-label={title} className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-6">
    <h2 className="flex items-center gap-3 text-base font-semibold text-white">
      <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${done ? 'bg-emerald-600' : 'bg-zinc-700'}`}>
        {done ? <Check size={15} aria-label="done" /> : n}
      </span>
      {title}
    </h2>
    <div className="mt-4 text-sm text-zinc-300">{children}</div>
  </section>
);

export const SetupView: React.FC = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<SetupStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ base_url: '', api_key: '', model: '', vision: false });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  // A working translator needs nothing more: the form for online services stays folded away.
  const [otherTranslator, setOtherTranslator] = useState(false);
  const filled = useRef(false);

  const load = useCallback(() => api.getSetupStatus().then((s) => {
    setStatus(s);
    // The app's gate (App.tsx) stops sending people here once the models are in.
    window.dispatchEvent(new CustomEvent('utsushi:setup', { detail: { modelsReady: s.models.ready } }));
    if (!filled.current) {
      filled.current = true;
      setForm((f) => ({ ...f, base_url: s.translator.base_url, model: s.translator.model, vision: s.translator.vision }));
    }
    return s;
  }).catch((e) => { setError(messageOf(e)); return null; }), []);

  useEffect(() => { load(); }, [load]);
  // While a download runs, ask again every second for the progress bar.
  const downloading = status?.models.download.running || status?.translator.ollama?.pull.running;
  useEffect(() => {
    if (!downloading) return;
    const timer = window.setInterval(load, 1000);
    return () => window.clearInterval(timer);
  }, [downloading, load]);

  if (error && !status) return <main className="p-10 text-sm text-red-300">{error}</main>;
  if (!status) return <main role="status" className="p-10 text-sm text-zinc-500">Loading…</main>;

  const d = status.models.download;
  const percent = d.total_bytes ? Math.min(100, Math.round(d.done_bytes / d.total_bytes * 100)) : 0;
  const start = (pack: 'core' | 'characters') => api.downloadModels(pack).then(load).catch((e) => setError(messageOf(e)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setSaved(null); setError(null);
    try {
      const t = await api.setTranslatorService({ base_url: form.base_url, model: form.model, vision: form.vision,
        ...(form.api_key && { api_key: form.api_key }) });
      setSaved(t.reachable ? 'Connected.' : 'Saved, but nothing answered at that address. Check the address and the key.');
      setForm((f) => ({ ...f, api_key: '' }));
      await load();
    } catch (err) { setError(messageOf(err)); } finally { setSaving(false); }
  };

  const t = status.translator;
  const ol = t.ollama;
  const pull = ol?.pull;
  const pullPercent = pull?.total ? Math.min(100, Math.round(pull.completed / pull.total * 100)) : 0;
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-12">
      <p className="text-2xl font-black tracking-tight text-white"><Logo size="lg" /></p>
      <h1 className="mt-6 text-xl font-bold text-white">{status.ready ? 'Setup' : 'Two things before the first page'}</h1>
      <p className="mt-1 text-sm text-zinc-400">Everything runs on this computer. Your pages never leave it, except the text sent to the translator you choose.</p>
      <p data-testid="rights-notice" className="mt-5 rounded-md border border-zinc-700 bg-zinc-900/60 p-4 text-sm text-zinc-300">
        <b className="text-white">Use Utsushi only on manga you have the right to translate:</b> your own work, titles a
        publisher has licensed you for, or works released for free reuse. It is not made for translating
        other people's manga without their permission.
      </p>
      {error && <p role="alert" className="mt-4 rounded-md border border-red-800 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}

      <div className="mt-8 space-y-5">
        <Step n={1} title="Reading and cleaning models" done={status.models.ready}>
          {status.models.ready ? (
            <p>Installed: they find the text, read the Japanese and erase it.</p>
          ) : d.running ? (
            <div>
              <div className="h-2 overflow-hidden rounded bg-zinc-800" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Download">
                <div className="h-full bg-primary transition-all" style={{ width: `${percent}%` }} />
              </div>
              <p className="mt-2 text-xs text-zinc-400">{percent}% · {Math.round(d.done_bytes / 2 ** 20)} of {Math.round(d.total_bytes / 2 ** 20)} MB</p>
            </div>
          ) : (
            <div>
              <p>A one-time download of {status.models.missing_mb} MB.</p>
              {d.error && <p role="alert" className="mt-2 text-red-300">{d.error}</p>}
              <button type="button" className={`${button} mt-4`} onClick={() => start('core')}><Download size={15} aria-hidden="true" />{d.error ? 'Try again' : 'Download'}</button>
            </div>
          )}
          {status.models.ready && !status.models.characters_ready && !d.running && (
            <p className="mt-3 text-zinc-400">Optional: the character finder ("who is on this page"), {status.models.characters_mb} MB.{' '}
              <button type="button" className="font-semibold text-primary hover:underline" onClick={() => start('characters')}>Download it</button>
            </p>
          )}
        </Step>

        <Step n={2} title="Translator" done={t.reachable}>
          <p>
            {t.kind === 'local' && 'A translator model is running on this computer, and the app is using it.'}
            {t.kind === 'ollama' && `Ollama is running on this computer. The app translates with ${ol?.model}.`}
            {t.kind === 'ollama-empty' && 'Ollama is running, but it has no translation model yet.'}
            {t.kind === 'service' && (t.reachable ? `Connected to ${t.base_url}.` : `Nothing answers at ${t.base_url}.`)}
            {t.kind === 'none' && 'The translation is written by a language model. Choose where it runs:'}
          </p>
          {ol && (
            <div className="mt-4 rounded-md border border-zinc-800 p-4" data-testid="ollama-box">
              {!ol.running && (
                <p>
                  Nothing is translating yet. The easiest way is <a className="font-semibold text-primary hover:underline" href="https://ollama.com/download" target="_blank" rel="noreferrer">Ollama</a>:
                  free, runs on this computer, nothing leaves it. Install it, start it, then{' '}
                  <button type="button" className="font-semibold text-primary hover:underline" onClick={() => load()}>check again</button>.
                  Or use a translator service below.
                </p>
              )}
              {ol.running && ol.models.length > 0 && (
                <div>
                  <label htmlFor="ollama-model" className="block text-sm font-medium text-zinc-300">Model Ollama translates with</label>
                  <select id="ollama-model" className={field} value={ol.model ?? ''}
                    onChange={(e) => api.pickOllamaModel(e.target.value).then(load).catch((err) => setError(messageOf(err)))}>
                    {ol.models.map((m) => <option key={m.name} value={m.name}>{m.name} ({m.size_gb} GB)</option>)}
                  </select>
                  <p className="mt-2 text-xs text-zinc-500">Gemma models translate manga best. You can download one with Ollama at any time.</p>
                </div>
              )}
              {ol.running && pull?.running && (
                <div className="mt-3">
                  <div className="h-2 overflow-hidden rounded bg-zinc-800" role="progressbar" aria-valuenow={pullPercent} aria-valuemin={0} aria-valuemax={100} aria-label="Model download">
                    <div className="h-full bg-primary transition-all" style={{ width: `${pullPercent}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-zinc-400">Downloading {pull.model}: {pull.total ? `${pullPercent}%` : pull.status}</p>
                </div>
              )}
              {ol.running && !pull?.running && (
                <div className={ol.models.length ? 'mt-4' : ''}>
                  {pull?.error && <p role="alert" className="mb-2 text-red-300">{pull.error}</p>}
                  <button type="button" className={quiet} onClick={() => api.pullOllamaModel(ol.recommended).then(load).catch((err) => setError(messageOf(err)))}>
                    <Download size={15} aria-hidden="true" />Download {ol.recommended}
                  </button>
                  <span className="ml-3 text-xs text-zinc-500">The size that fits this computer. It can take a while.</span>
                </div>
              )}
            </div>
          )}
          {t.reachable && !otherTranslator && (
            <button type="button" className={`${quiet} mt-4`} onClick={() => setOtherTranslator(true)}>Use a different translator</button>
          )}
          {(!t.reachable || otherTranslator) && (<>
          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.name} type="button" title={p.note} className={quiet}
                onClick={() => setForm((f) => ({ ...f, base_url: p.base_url, model: p.model, vision: p.vision }))}>{p.name}</button>
            ))}
          </div>
          <form onSubmit={save} className="mt-4">
            <label htmlFor="llm-url" className="block text-sm font-medium text-zinc-300">Address</label>
            <input id="llm-url" className={field} placeholder="https://…" value={form.base_url} onChange={(e) => setForm({ ...form, base_url: e.target.value })} />
            <label htmlFor="llm-key" className="mt-4 block text-sm font-medium text-zinc-300">API key {t.has_key && <span className="font-normal text-zinc-500">(one is saved; leave empty to keep it)</span>}</label>
            <input id="llm-key" type="password" autoComplete="off" className={field} value={form.api_key} onChange={(e) => setForm({ ...form, api_key: e.target.value })} />
            <label htmlFor="llm-model" className="mt-4 block text-sm font-medium text-zinc-300">Model</label>
            <input id="llm-model" className={field} placeholder="google/gemma-4-27b-it" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
            <label className="mt-4 flex items-center gap-2 text-sm text-zinc-300">
              <input type="checkbox" className="h-4 w-4 accent-primary" checked={form.vision} onChange={(e) => setForm({ ...form, vision: e.target.checked })} />
              This model can look at images (it then sees the page while translating)
            </label>
            <div className="mt-5 flex items-center gap-3">
              <button type="submit" className={quiet} disabled={saving}>{saving && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}Save and test</button>
              {saved && <span role="status" className="text-sm text-zinc-300">{saved}</span>}
            </div>
          </form>
          </>)}
        </Step>
      </div>

      {status.installed && <UpdatesPanel version={status.version} />}

      <div className="mt-8 flex items-center justify-between">
        <span className="text-xs text-zinc-500">Utsushi Manga {status.version}</span>
        <button type="button" className={button} disabled={!status.models.ready} onClick={() => navigate('/')}>
          {status.ready ? 'Open the Studio' : 'Continue without a translator'}
        </button>
      </div>
    </main>
  );
};
