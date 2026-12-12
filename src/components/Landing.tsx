import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Languages, MessageSquare, PenTool, Sparkles } from 'lucide-react';
import { api } from '../lib/api';

/**
 * The public front door: what Utsushi Manga is, one real page translating under the reader's scroll,
 * and the waitlist. Layout follows reading platforms (a clear header, series cards, plenty of
 * room) rather than a marketing film; the one bespoke move is the scroll section, where the
 * page turns English in manga reading order, right to left.
 *
 * The pictures are pages from Give My Regards to Black Jack (Shuho Sato), free to reuse with
 * credit; they live in public/landing/, which is kept out of git like every other page.
 */

const IMG = '/landing';
const CREDIT = 'Give My Regards to Black Jack / SHUHO SATO (ブラックジャックによろしく／佐藤秀峰)';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ─── Waitlist form (used in the hero and at the end) ─────────────────────────────── */

const WaitlistForm: React.FC<{ id: string; large?: boolean }> = ({ id, large }) => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('busy');
    setError(null);
    try {
      await api.joinWaitlist(email);
      setState('done');
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Try again in a moment.');
      setState('idle');
    }
  };

  if (state === 'done') {
    return (
      <p role="status" className={`flex items-center gap-2 font-medium text-emerald-300 ${large ? 'text-lg' : ''}`}>
        <Check size={18} aria-hidden="true" /> You're on the list. We'll email you once, when it opens.
      </p>
    );
  }
  return (
    <form onSubmit={submit} aria-label="Join the waitlist" className="w-full max-w-md">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={id} className="sr-only">Email address</label>
        <input
          id={id} type="email" required autoComplete="email" placeholder="you@example.com"
          value={email} onChange={(e) => setEmail(e.target.value)}
          className={`min-w-0 flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 text-white placeholder:text-zinc-500 outline-none focus:border-primary focus:ring-1 focus:ring-primary ${large ? 'py-3 text-base' : 'py-2.5 text-sm'}`}
        />
        <button
          type="submit" disabled={state === 'busy'}
          className={`inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 font-semibold text-on-primary transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60 ${large ? 'py-3' : 'py-2.5 text-sm'}`}
        >
          {state === 'busy' ? 'Joining…' : 'Join the waitlist'}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
    </form>
  );
};

/* ─── Header ───────────────────────────────────────────────────────────────────────── */

const Header: React.FC = () => (
  <header className="sticky top-0 z-30 border-b border-white/5 bg-zinc-950/85 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
      <a href="#top" className="flex items-baseline gap-1.5" aria-label="Utsushi Manga home">
        <span className="font-condensed text-2xl font-bold tracking-wide text-white">UTSUSHI</span>
        <span className="text-sm text-primary" aria-hidden="true">写し · manga</span>
      </a>
      <nav aria-label="Sections" className="hidden items-center gap-5 text-sm text-zinc-400 md:flex">
        <a href="#series" className="hover:text-white">Series</a>
        <a href="#how" className="hover:text-white">How it works</a>
        <a href="#translators" className="hover:text-white">For translators</a>
      </nav>
      <div className="ml-auto flex items-center gap-3">
        <Link to="/login" className="text-sm text-zinc-300 hover:text-white">Log in</Link>
        <a href="#waitlist" className="rounded-md bg-primary px-3.5 py-2 text-sm font-semibold text-on-primary hover:brightness-110">
          Join the waitlist
        </a>
      </div>
    </div>
  </header>
);

/* ─── Hero: two real pages, Japanese behind, Utsushi's English in front ──────────────── */

const Hero: React.FC = () => {
  const stack = useRef<HTMLDivElement>(null);
  // A little depth under the pointer: the two pages move by different amounts.
  useEffect(() => {
    const el = stack.current;
    if (!el || prefersReducedMotion()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', String((e.clientX - (r.left + r.width / 2)) / r.width));
      el.style.setProperty('--my', String((e.clientY - (r.top + r.height / 2)) / r.height));
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-20">
      <div>
        <h1 className="font-condensed text-4xl font-bold uppercase leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
          Manga in English,<br />lettered like the <span className="text-primary">real thing</span>.
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-zinc-300">
          Utsushi Manga translates the whole page. It reads the Japanese, cleans the balloons and letters the
          English back in, so you read the art the way the artist drew it.
        </p>
        <div className="mt-8"><WaitlistForm id="hero-email" /></div>
        <p className="mt-3 text-sm text-zinc-500">Leave your email and we'll tell you when Utsushi Manga opens. Nothing else.</p>
      </div>

      <div ref={stack} className="relative mx-auto h-[360px] w-[255px] sm:h-[500px] sm:w-[355px]" style={{ ['--mx' as string]: 0, ['--my' as string]: 0 }}>
        <figure
          className="absolute inset-0 rotate-[-6deg] overflow-hidden rounded-md shadow-[0_18px_40px_rgba(0,0,0,0.55)] ring-1 ring-white/10 transition-transform duration-300 ease-out"
          style={{ translate: 'calc(var(--mx) * -10px - 2.5rem) calc(var(--my) * -8px)' }}
        >
          <img src={`${IMG}/p13-ja.webp`} alt="The original Japanese page" className="h-full w-full object-cover opacity-80" />
          <figcaption className="absolute left-2 top-2 rounded bg-black/70 px-2 py-0.5 text-xs text-zinc-300">Japanese</figcaption>
        </figure>
        <figure
          className="absolute inset-0 rotate-[3deg] overflow-hidden rounded-md shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-1 ring-white/15 transition-transform duration-300 ease-out"
          style={{ translate: 'calc(var(--mx) * 14px + 2rem) calc(var(--my) * 10px + 1rem)' }}
        >
          <img src={`${IMG}/p13-en.webp`} alt="The same page translated and lettered by Utsushi Manga" className="h-full w-full object-cover" />
          <figcaption className="absolute right-2 top-2 rounded bg-primary px-2 py-0.5 text-xs font-semibold text-on-primary">Utsushi Manga</figcaption>
        </figure>
      </div>
    </section>
  );
};

/* ─── Series row, the way a reading site lists what's on it ──────────────────────── */

const SeriesRow: React.FC = () => (
  <section id="series" aria-labelledby="series-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
    <div className="flex items-end justify-between gap-4">
      <h2 id="series-title" className="text-xl font-bold text-white">Now translating</h2>
      <p className="text-sm text-zinc-500">More series as publishers join</p>
    </div>
    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      <article className="group col-span-2 flex gap-4 rounded-lg bg-zinc-900/70 p-3 ring-1 ring-white/5 sm:col-span-3 lg:col-span-3">
        <img src={`${IMG}/cover-bj.webp`} alt="Give My Regards to Black Jack, volume 1 cover" className="h-44 w-32 flex-none rounded object-cover sm:h-52 sm:w-36" />
        <div className="min-w-0 py-1">
          <h3 className="text-lg font-bold leading-snug text-white">Give My Regards to Black Jack</h3>
          <p className="mt-0.5 text-sm text-zinc-400">Shuho Sato</p>
          <ul className="mt-3 flex flex-wrap gap-1.5 text-xs" aria-label="Tags">
            {['Medical', 'Drama', 'Seinen'].map((t) => (
              <li key={t} className="rounded bg-zinc-800 px-2 py-0.5 text-zinc-300">{t}</li>
            ))}
          </ul>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-400">
            A new intern at a top university hospital finds out what medicine in Japan actually runs on.
            All 13 volumes are translated by Utsushi Manga and in review.
          </p>
        </div>
      </article>
      {[0, 1].map((i) => (
        <div key={i} aria-hidden="true" className="hidden items-center justify-center rounded-lg border border-dashed border-zinc-800 p-4 text-center text-sm text-zinc-600 lg:flex">
          Your series here
        </div>
      ))}
    </div>
  </section>
);

/* ─── The peak: a real page translates under the reader's scroll, right to left ───── */

const STEPS = [
  { title: 'Read', body: 'Every balloon and caption is found and read, in the order a Japanese reader takes them.', icon: BookOpen },
  { title: 'Clean', body: 'The Japanese lifts off the page. The balloons and art underneath are rebuilt.', icon: Sparkles },
  { title: 'Letter', body: 'The English is set back into each balloon, in a size and face that fit it.', icon: PenTool },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));

const ScrollTranslate: React.FC = () => {
  const section = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const [still] = useState(prefersReducedMotion);

  useEffect(() => {
    if (still) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(clamp(-r.top / Math.max(1, r.height - window.innerHeight)));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, [still]);

  // Reduced motion: the three stages side by side, nothing moves.
  if (still) {
    return (
      <section id="how" aria-labelledby="how-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
        <h2 id="how-title" className="text-3xl font-bold text-white">One page, three steps</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {(['p07-ja', 'p07-clean', 'p07-en'] as const).map((src, i) => (
            <figure key={src}>
              <img src={`${IMG}/${src}.webp`} alt={`${STEPS[i].title}: the page at this step`} className="w-full rounded-md" />
              <figcaption className="mt-3"><b className="text-white">{STEPS[i].title}.</b> <span className="text-zinc-400">{STEPS[i].body}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>
    );
  }

  // 0 to 0.12: hold on the Japanese. 0.12 to 0.47: the text lifts off. 0.55 to 0.9: the English goes in.
  const clean = clamp((p - 0.12) / 0.35);
  const letter = clamp((p - 0.55) / 0.35);
  const step = letter > 0 ? 2 : clean > 0 ? 1 : 0;
  const edge = letter > 0 && letter < 1 ? 1 - letter : clean > 0 && clean < 1 ? 1 - clean : null;

  return (
    <section id="how" ref={section} aria-labelledby="how-title" className="relative h-[320vh] scroll-mt-16">
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] items-center">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-5 px-4 sm:px-6 md:grid-cols-[1fr_minmax(0,420px)] md:gap-10">
          <div className="order-2 md:order-1">
            <h2 id="how-title" className="font-condensed text-2xl font-bold uppercase tracking-tight text-white sm:text-4xl">
              Watch a page turn English
            </h2>
            <p className="mt-3 hidden max-w-md text-zinc-400 md:block">
              It goes right to left, the way the page is read. This is the actual output, not a mock-up.
            </p>
            <ol className="mt-4 space-y-5 md:mt-8">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                const on = i === step;
                return (
                  <li key={s.title} className={`gap-4 transition-opacity duration-300 ${on ? 'flex opacity-100' : 'hidden opacity-35 md:flex'}`} aria-current={on ? 'step' : undefined}>
                    <span className={`mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-full ${on ? 'bg-primary text-on-primary' : 'bg-zinc-800 text-zinc-400'}`}>
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-semibold text-white">{s.title}</h3>
                      <p className="mt-0.5 max-w-sm text-sm leading-relaxed text-zinc-400">{s.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="order-1 md:order-2">
            <div className="relative mx-auto aspect-[848/1200] w-full max-w-[calc((100svh-4rem)*0.42)] md:max-w-[min(420px,calc((100vh-9rem)*0.7067))] overflow-hidden rounded-md shadow-[0_30px_70px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
              <img src={`${IMG}/p07-ja.webp`} alt="A page of Give My Regards to Black Jack, translating from Japanese to English as you scroll" className="absolute inset-0 h-full w-full" />
              <img src={`${IMG}/p07-clean.webp`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full"
                   style={{ clipPath: `inset(0 0 0 ${(1 - clean) * 100}%)` }} />
              <img src={`${IMG}/p07-en.webp`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full"
                   style={{ clipPath: `inset(0 0 0 ${(1 - letter) * 100}%)` }} />
              {edge !== null && (
                <div aria-hidden="true" className="absolute inset-y-0 w-[3px] bg-primary shadow-[0_0_0_1px_rgba(0,0,0,0.25)]"
                     style={{ left: `calc(${edge * 100}% - 1.5px)` }} />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ─── Honest comparison with the publisher's English ──────────────────────────────── */

const Compare: React.FC = () => (
  <section aria-labelledby="compare-title" className="border-y border-white/5 bg-zinc-950">
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="max-w-2xl">
        <h2 id="compare-title" className="text-3xl font-bold text-white">Next to the official edition</h2>
        <p className="mt-3 text-zinc-400">
          The same page from Utsushi Manga and from the publisher's English release. We check our work against
          professional editions, and not every page is this close yet. Judge it yourself.
        </p>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <figure>
          <img src={`${IMG}/p10-yomu.webp`} alt="Page 10 as translated by Utsushi Manga" loading="lazy" className="w-full rounded-md ring-1 ring-white/10" />
          <figcaption className="mt-2 text-sm font-semibold text-white">Utsushi Manga</figcaption>
        </figure>
        <figure>
          <img src={`${IMG}/p10-official.webp`} alt="Page 10 in the official English edition" loading="lazy" className="w-full rounded-md ring-1 ring-white/10" />
          <figcaption className="mt-2 text-sm font-semibold text-zinc-400">Official English edition</figcaption>
        </figure>
      </div>
    </div>
  </section>
);

/* ─── For translators: the Studio ─────────────────────────────────────────────────── */

const FEATURES = [
  { icon: Languages, title: 'Fix any balloon', body: 'Edit the Japanese or the English, redraw a box, and the page re-letters itself as you type.' },
  { icon: MessageSquare, title: 'Ask the translator', body: 'A chat for every balloon: ask why a line reads the way it does and take the version you like.' },
  { icon: PenTool, title: 'Lettering suggestions', body: 'Trained on a professional English edition: which signs to leave in Japanese, which captions to join.' },
];

const Translators: React.FC = () => (
  <section id="translators" aria-labelledby="translators-title" className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-[1fr_auto]">
    <div>
      <h2 id="translators-title" className="text-3xl font-bold text-white">For translators and editors</h2>
      <p className="mt-3 max-w-xl text-zinc-400">
        The machine does the first draft of every page. People make it right in the Studio, and every fix
        teaches Utsushi Manga the series.
      </p>
      <ul className="mt-8 grid gap-6 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <li key={title}>
            <Icon size={20} className="text-primary" aria-hidden="true" />
            <h3 className="mt-2 font-semibold text-white">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-zinc-400">{body}</p>
          </li>
        ))}
      </ul>
    </div>
    <img src={`${IMG}/studio-panel.webp`} alt="The Studio's balloon panel with a lettering suggestion" loading="lazy"
         className="mx-auto w-[260px] rounded-lg ring-1 ring-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.55)]" />
  </section>
);

/* ─── The close ───────────────────────────────────────────────────────────────────── */

const Close: React.FC = () => (
  <section id="waitlist" aria-labelledby="waitlist-title" className="scroll-mt-20 px-4 pb-24 pt-8 sm:px-6">
    <div className="mx-auto max-w-3xl rounded-2xl bg-zinc-900 px-6 py-12 text-center ring-1 ring-white/10 sm:px-12">
      <h2 id="waitlist-title" className="font-condensed text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl">
        Be first to read it
      </h2>
      <p className="mx-auto mt-3 max-w-md text-zinc-400">One email when Utsushi Manga opens. No newsletter, no sharing your address.</p>
      <div className="mt-8 flex justify-center"><WaitlistForm id="close-email" large /></div>
    </div>
  </section>
);

const Footer: React.FC = () => (
  <footer className="border-t border-white/5 px-4 py-8 text-sm text-zinc-500 sm:px-6">
    <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p><span className="font-condensed font-bold text-zinc-300">Utsushi Manga</span> · manga translation, page by page</p>
      <p>Pages shown: {CREDIT}</p>
    </div>
  </footer>
);

export const Landing: React.FC = () => {
  useEffect(() => { document.title = 'Utsushi Manga · Manga in English, lettered like the real thing'; }, []);
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <a href="#how" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-zinc-950">
        Skip to how it works
      </a>
      <Header />
      <main>
        <Hero />
        <SeriesRow />
        <ScrollTranslate />
        <Compare />
        <Translators />
        <Close />
      </main>
      <Footer />
    </div>
  );
};
