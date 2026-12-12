// Typed fetch helpers for the FastAPI backend.
// All calls go to /api/* and are proxied by Express (see server.ts).

import type { Project, Chapter, Bubble, Box, LetteringPlan } from "../types";

// ────────────────────────────────────────────────────────────
// Raw FastAPI response shapes (mirror what the backend returns).
// ────────────────────────────────────────────────────────────

export interface NameToCheck {
  kind: 'term' | 'character';
  id: number;
  japanese: string;
  english: string;
  category: string;
}

export interface ChapterSummary {
  chapter_id?: number;
  chapter_num: number;
  summary: string;
}

export interface LetteringFace {
  url: string; uppercase: boolean; size_scale: number; tone: string | null;
  category: string; uploaded: boolean;
}

export interface ChatTurn { role: "user" | "assistant"; content: string; at: string }

export interface ProjectRaw {
  id: number;
  series_name: string;
  created_at: string;
  profile_path: string | null;
  chapters_count: number;
  acceptance_rate: number;
  cover_image_url?: string | null;
  synopsis?: string | null;
  status?: string | null;
  demographics?: string | null;
  release_year?: number | null;
  source_lang?: string | null;
  target_lang?: string | null;
  tags?: string[];
}

export interface ChapterRaw {
  id: number;
  project_id: number;
  chapter_num: number;
  status: string;
  total_pages: number;
  total_bubbles: number;
  reviewed_bubbles: number;
  accepted_bubbles: number;
  created_at: string | null;
}

export interface PageRaw {
  id: number;
  page_num: number;
  status: string;
  bubble_count: number;
  original_image_url: string | null;
  inpainted_image_url: string | null;
}

export interface BubbleRaw {
  id: number;
  bubble_index: number;
  bubble_type: string;
  rotation?: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  mask_points: string | null;
  japanese_text: string | null;
  suggested_translation: string | null;
  human_translation: string | null;
  status: string;
  ocr_confidence: number | null;
  quality_score: number | null;
  notes: string | null;
  is_manual: boolean;
  mode: string;
  font_family: string | null;
  font_bold?: boolean;
  font_italic?: boolean;
  font_color?: string | null;
  stroke_color?: string | null;
  stroke_width?: number | null;
  font_size: number | null;
  lettering_plan?: string | null;
  unsure?: boolean;
  question?: string | null;
  sfx_match?: string | null;
  sfx_x?: number | null;
  sfx_y?: number | null;
  sfx_rotation?: number | null;
  sfx_scale?: number | null;
}

/** What a sound effect's reading was matched to (src/sfx.describe). */
export type SfxMatch = { family: string; english: string | null; meaning: string | null; score: number; trusted: boolean; read: string };
export function parseSfx(raw?: string | null): SfxMatch | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as SfxMatch; } catch { return null; }
}

/** A page's English as text with positions (src/api/bubbles.page_letters): the Reader draws it
 *  over the cleaned art so it stays sharp, and the editor shows sound-effect subtitles from it. */
export type LetterLine = { text: string; x: number; y: number; anchor: 'start' | 'middle' | 'end'; w?: number };   // w: its width on the page
export type LetterItem = {
  id: number; kind: 'box' | 'subtitle'; font_file: string; size: number; fill: string; stroke: string;
  stroke_width: number; bold: boolean; italic: boolean; rotation: number; centre: [number, number]; lines: LetterLine[];
  box?: [number, number, number, number];    // the rectangle it was laid out in (before any turn)
};
export type PageLetters = { width: number; height: number; items: LetterItem[] };
export type SfxStyle = 'series' | 'subtitle' | 'replace' | 'keep';
/** The installed app's updates (src/updater.status). kind: a patch to install, a new program to download, or nothing. */
export type UpdateState = {
  current: string; enabled: boolean; installed_app: boolean; kind: 'patch' | 'download' | 'none'; latest: string | null;
  notes: string; size: number; download: string; page: string; patched: boolean; error: string;
  installing: boolean; done_bytes: number; total_bytes: number; install_error: string; ready: string;
};
export type SfxPlace = { x: number | null; y: number | null; rotation: number; scale: number };

// ────────────────────────────────────────────────────────────
// HTTP wrapper
// ────────────────────────────────────────────────────────────

/** An API failure carrying the server's human-readable message. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function toApiError(res: Response, url: string): Promise<ApiError> {
  // A 401 outside sign-in means the session ended; the app sends them to sign in.
  if (res.status === 401 && !url.startsWith("/api/auth/")) {
    window.dispatchEvent(new Event("yomu:session-expired"));
  }
  const text = await res.text().catch(() => "");
  try {
    const detail = JSON.parse(text).detail;
    if (typeof detail === "string") return new ApiError(res.status, detail);
  } catch {
    /* not JSON: fall through */
  }
  return new ApiError(res.status, "Something went wrong. Please try again.");
}

async function jsonFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) throw await toApiError(res, url);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

// ────────────────────────────────────────────────────────────
// Adapters — FastAPI shapes → YOMU UI shapes
// ────────────────────────────────────────────────────────────

function timeAgo(iso: string | null): string {
  if (!iso) return "—";
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return `${Math.floor(d / 7)}w ago`;
}

function rawToProject(r: ProjectRaw): Project {
  return {
    id: String(r.id),
    title: r.series_name,
    lastActivity: timeAgo(r.created_at),
    acceptanceRate: Math.round((r.acceptance_rate || 0) * 100),
    status: r.acceptance_rate >= 0.85 ? "Ready" : r.acceptance_rate >= 0.5 ? "Needs Review" : "In Progress",
    chapters: r.chapters_count,
    cover: r.cover_image_url || null,
    synopsis: r.synopsis,
    demographics: r.demographics,
    release_year: r.release_year,
    tags: r.tags ?? [],
  };
}

function rawToChapter(r: ChapterRaw): Chapter {
  const status = r.status === "complete" ? "Complete"
    : r.status === "processing" || r.status === "queued" ? "Processing" : "In Progress";
  return {
    queued: r.status === "queued",
    id: String(r.id),
    number: r.chapter_num,
    pages: r.total_pages,
    bubbles: r.total_bubbles,
    status,
    reviewedCount: r.reviewed_bubbles,
  };
}

function parsePlan(raw: string | null | undefined): LetteringPlan | null {
  if (!raw) return null;
  try { return JSON.parse(raw) as LetteringPlan; } catch { return null; }
}

function rawToBubble(r: BubbleRaw): Bubble {
  // Map FastAPI status → YOMU status
  let uiStatus: Bubble["status"] = "ok";
  if (r.status === "pending" || r.status === "needs_review") uiStatus = "fix";
  else if (r.status === "in_progress") uiStatus = "active";

  // Map bubble_type → UI type
  const t = r.bubble_type.toLowerCase();
  const type: Bubble["type"] = t.includes("narration")
    ? "narration"
    : t.includes("thought")
    ? "thought"
    : "bubble";

  // For now we render bubbles in absolute pixels from the bbox.
  // The reviewer view normalises against the page image size.
  return {
    id: String(r.id),
    box: { x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2 },
    kind: r.bubble_type,
    fontSize: r.font_size,
    fontFamily: r.font_family,
    fontBold: Boolean(r.font_bold),
    fontItalic: Boolean(r.font_italic),
    fontColor: r.font_color ?? null,
    strokeColor: r.stroke_color ?? null,
    strokeWidth: r.stroke_width ?? null,
    rotation: r.rotation ?? 0,
    keepJapanese: r.mode === 'keep_japanese',
    sfxStyle: ({ sfx_subtitle: 'subtitle', sfx_replace: 'replace', keep_japanese: 'keep' } as Record<string, SfxStyle>)[r.mode] ?? 'series',
    unsure: Boolean(r.unsure),
    sfxMatch: parseSfx(r.sfx_match),
    sfxPlace: { x: r.sfx_x ?? null, y: r.sfx_y ?? null, rotation: r.sfx_rotation ?? 0, scale: r.sfx_scale ?? 1 },
    hasOwnEnglish: Boolean(r.human_translation?.trim()),
    question: r.question ?? '',
    plan: parsePlan(r.lettering_plan),
    sourceText: r.japanese_text || "",
    translation: r.human_translation || r.suggested_translation || "",
    notes: r.notes || undefined,
    confidence: r.ocr_confidence ?? 0,
    status: uiStatus,
    type,
    shape: r.mask_points ? "polygon" : "rect",
    top: `${r.y1}px`,
    left: `${r.x1}px`,
    width: `${r.x2 - r.x1}px`,
    height: `${r.y2 - r.y1}px`,
  };
}

/** The server's message when there is one, for showing to the user. */
export const messageOf = (e: unknown): string => (e instanceof Error ? e.message : String(e));

// ────────────────────────────────────────────────────────────
// Public API
// ────────────────────────────────────────────────────────────

export interface Account {
  id: number;
  email: string | null;
  display_name: string | null;
  role: "reader" | "translator" | "editor" | "admin";
}

export interface TeamMember extends Account {
  is_disabled: boolean | null;
  has_password: boolean;
}

export interface SeriesCard {
  series_name: string;
  cover_image_url: string | null;
  chapter_count: number;
  tags: { slug: string; label: string }[];
}

export interface SeriesDetail extends SeriesCard {
  synopsis: string | null;
}

export interface PublicChapter {
  id: number;
  chapter_num: number;
  total_pages: number;
}

export interface ChapterToRead {
  series_name: string;
  chapter_num: number;
  pages: { page_num: number; image_url: string; art_url?: string | null; letters_url?: string | null }[];
  previous_chapter: number | null;
  next_chapter: number | null;
}

export interface SessionInfo {
  account: Account | null;
  registration_open: boolean;
}

export const api = {
  session: () => jsonFetch<SessionInfo>("/api/auth/session"),
  login: (email: string, password: string) =>
    jsonFetch<Account>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  logout: () => jsonFetch<void>("/api/auth/logout", { method: "POST" }),
  setPasswordWithLink: (token: string, new_password: string) =>
    jsonFetch<Account>("/api/auth/set-password", { method: "POST", body: JSON.stringify({ token, new_password }) }),
  changePassword: (current_password: string, new_password: string) =>
    jsonFetch<void>("/api/auth/password", { method: "POST", body: JSON.stringify({ current_password, new_password }) }),
  publicSeries: () => jsonFetch<SeriesCard[]>("/api/public/series"),
  publicSeriesDetail: (series: string) =>
    jsonFetch<SeriesDetail>(`/api/public/series/${encodeURIComponent(series)}`),
  publicChapters: (series: string) =>
    jsonFetch<PublicChapter[]>(`/api/public/series/${encodeURIComponent(series)}/chapters`),
  publicChapter: (series: string, chapter: number) =>
    jsonFetch<ChapterToRead>(`/api/public/series/${encodeURIComponent(series)}/chapters/${chapter}`),
  publishChapter: (id: string) => jsonFetch<ChapterRaw>(`/api/chapters/${id}/publish`, { method: "POST" }),
  deleteChapter: (id: string) => jsonFetch<void>(`/api/chapters/${id}`, { method: "DELETE" }),
  unpublishChapter: (id: string) => jsonFetch<ChapterRaw>(`/api/chapters/${id}/unpublish`, { method: "POST" }),
  listMembers: () => jsonFetch<TeamMember[]>("/api/auth/users"),
  invite: (email: string, role: string) =>
    jsonFetch<{ path: string }>("/api/auth/invite", { method: "POST", body: JSON.stringify({ email, role }) }),
  updateMember: (id: number, change: { role?: string; is_disabled?: boolean }) =>
    jsonFetch<TeamMember>(`/api/auth/users/${id}`, { method: "PATCH", body: JSON.stringify(change) }),

  async listProjects(): Promise<Project[]> {
    const raw = await jsonFetch<ProjectRaw[]>("/api/projects");
    return raw.map(rawToProject);
  },

  async createProject(seriesName: string): Promise<Project> {
    const raw = await jsonFetch<ProjectRaw>(`/api/projects`, {
      method: 'POST',
      body: JSON.stringify({ series_name: seriesName }),
    });
    return rawToProject(raw);
  },

  async updateProjectMeta(seriesName: string, patch: {
    cover_image_url?: string | null;
    synopsis?: string | null;
    status?: string | null;
    demographics?: string | null;
    release_year?: number | null;
    source_lang?: string | null;
    target_lang?: string | null;
    tags?: string[] | null;
  }): Promise<Project> {
    const raw = await jsonFetch<ProjectRaw>(`/api/projects/${encodeURIComponent(seriesName)}/meta`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    return rawToProject(raw);
  },

  async deleteProject(seriesName: string): Promise<void> {
    return jsonFetch<void>(`/api/projects/${encodeURIComponent(seriesName)}`, { method: 'DELETE' });
  },

  async getProjectChapters(seriesName: string): Promise<Chapter[]> {
    const raw = await jsonFetch<ChapterRaw[]>(`/api/projects/${encodeURIComponent(seriesName)}/chapters`);
    return raw.map(rawToChapter);
  },

  async getChapter(chapterId: string): Promise<ChapterRaw> {
    return jsonFetch<ChapterRaw>(`/api/chapters/${chapterId}`);
  },

  async getChapterPages(chapterId: string): Promise<PageRaw[]> {
    return jsonFetch<PageRaw[]>(`/api/chapters/${chapterId}/pages`);
  },

  async getPageBubbles(pageId: number): Promise<Bubble[]> {
    const raw = await jsonFetch<BubbleRaw[]>(`/api/pages/${pageId}/bubbles`);
    return raw.map(rawToBubble);
  },

  // ── Chat with the translator about one box ──────────────────
  async getBubbleChat(bubbleId: string): Promise<{ turns: ChatTurn[] }> {
    return jsonFetch(`/api/bubbles/${bubbleId}/chat`);
  },

  async sendBubbleChat(bubbleId: string, message: string): Promise<{ turns: ChatTurn[]; suggestions: string[] }> {
    return jsonFetch(`/api/bubbles/${bubbleId}/chat`, { method: "POST", body: JSON.stringify({ message }) });
  },

  async clearBubbleChat(bubbleId: string): Promise<{ turns: ChatTurn[] }> {
    return jsonFetch(`/api/bubbles/${bubbleId}/chat`, { method: "DELETE" });
  },

  async correctBubble(bubbleId: string, body: { human_translation: string; notes?: string }) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/correct`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  async acceptBubble(bubbleId: string) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/accept`, { method: "POST" });
  },

  async translateBubble(bubbleId: string): Promise<{
    suggested_translation: string;
    engine: string;
    retries: number;
    glossary_terms_used: string[];
    missing_locked_terms: string[];
    previous_bubbles_count: number;
    next_bubbles_count: number;
  }> {
    return jsonFetch(`/api/bubbles/${bubbleId}/translate`, { method: "POST" });
  },

  async setBubbleNotes(bubbleId: string, notes: string) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/notes`, {
      method: "PATCH",
      body: JSON.stringify({ notes }),
    });
  },

  async createManualBubble(pageId: number, body: {
    x1: number; y1: number; x2: number; y2: number;
    bubble_type?: 'speech' | 'sfx' | 'narration' | 'thought' | 'signs' | 'erase';
    mode?: 'translate_and_inpaint' | 'manual_text';     // manual_text: the English given here, no correction logged
    manual_text?: string;
  }): Promise<Bubble> {
    return rawToBubble(await jsonFetch<BubbleRaw>(`/api/pages/${pageId}/bubbles/manual`, {
      method: 'POST',
      body: JSON.stringify({ mode: 'translate_and_inpaint', ...body }),
    }));
  },

  /** The box before rotating, and its angle (degrees clockwise about the centre). */
  async moveBox(bubbleId: string, box: Box, rotation = 0) {
    const points = [
      { x: box.x1, y: box.y1 }, { x: box.x2, y: box.y1 },
      { x: box.x2, y: box.y2 }, { x: box.x1, y: box.y2 },
    ];
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/polygon`, { method: 'POST', body: JSON.stringify({ points, rotation }) });
  },

  async deleteBubble(bubbleId: string) {
    return jsonFetch<{ status: string }>(`/api/bubbles/${bubbleId}`, { method: 'DELETE' });
  },

  async readBubble(bubbleId: string) {
    return jsonFetch<{ japanese_text: string; ocr_confidence: number; suggested_translation?: string | null; sfx_match?: string | null }>(`/api/bubbles/${bubbleId}/ocr`, { method: 'POST' });
  },

  async setBubbleSource(bubbleId: string, japanese_text: string) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/source`, { method: 'PATCH', body: JSON.stringify({ japanese_text }) });
  },

  /** The landing page's one action: no account needed, same answer for a new or known email. */
  async joinWaitlist(email: string) {
    return jsonFetch<{ status: string }>(`/api/public/waitlist`, { method: 'POST', body: JSON.stringify({ email }) });
  },

  // ── The installed app: first-run setup, translator service, updates (src/api/setup.py) ──
  async getSetupStatus() {
    return jsonFetch<SetupStatus>('/api/setup/status');
  },
  async downloadModels(pack: 'core' | 'characters' = 'core') {
    return jsonFetch<SetupStatus['models']['download']>('/api/setup/models/download', { method: 'POST', body: JSON.stringify({ pack }) });
  },
  /** apiKey undefined keeps the saved key. */
  async setTranslatorService(body: { base_url: string; api_key?: string; model: string; vision: boolean }) {
    return jsonFetch<SetupStatus['translator']>('/api/setup/translator', { method: 'PUT', body: JSON.stringify(body) });
  },
  async pickOllamaModel(model: string) {
    return jsonFetch<SetupStatus['translator']>('/api/setup/ollama-model', { method: 'PUT', body: JSON.stringify({ model }) });
  },
  async pullOllamaModel(model?: string) {
    return jsonFetch<unknown>('/api/setup/ollama/pull', { method: 'POST', body: JSON.stringify(model ? { model } : null) });
  },
  /** What the update feed offers (src/updater.py). force: ask now, not the hour-old answer. */
  async getUpdate(force = false) {
    return jsonFetch<UpdateState>(`/api/setup/update${force ? '?force=true' : ''}`);
  },
  async installUpdate() {
    return jsonFetch<UpdateState>('/api/setup/update/install', { method: 'POST' });
  },
  async restartApp() {
    return jsonFetch<{ restarting: boolean }>('/api/setup/update/restart', { method: 'POST' });
  },
  async undoUpdate() {
    return jsonFetch<{ undone: boolean }>('/api/setup/update/undo', { method: 'POST' });
  },

  /** Flag a line the translator isn't sure of, with the question for the proofreader. */
  async setUnsure(bubbleId: string, unsure: boolean, question: string) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/unsure`, { method: 'PATCH', body: JSON.stringify({ unsure, question }) });
  },

  /** Where a sound effect's English subtitle goes: centre on the page, turn in degrees, size as a multiple. x and y null = the app's choice. */
  async setSfxPlace(bubbleId: string, place: SfxPlace) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/sfx/place`, { method: 'PUT', body: JSON.stringify(place) });
  },

  /** How a sound effect is shown; with wholeSeries, also every sound effect of the series that has no choice of its own. */
  async setSfxStyle(bubbleId: string, style: SfxStyle, wholeSeries = false) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/sfx`, { method: 'PATCH', body: JSON.stringify({ style, whole_series: wholeSeries }) });
  },

  async getPageLetters(pageId: number) {
    return jsonFetch<PageLetters>(`/api/pages/${pageId}/letters`);
  },

  /** A published page's English as text (public). */
  async getPublicLetters(url: string) {
    return jsonFetch<PageLetters>(url);
  },

  async setKeepJapanese(bubbleId: string, keep_japanese: boolean) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/lettering`, { method: 'PATCH', body: JSON.stringify({ keep_japanese }) });
  },

  async setBubbleType(bubbleId: string, bubble_type: string) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/type`, { method: 'PATCH', body: JSON.stringify({ bubble_type }) });
  },

  async setBubbleFont(bubbleId: string, body: { font_size?: number; font_family?: string; font_bold?: boolean; font_italic?: boolean; font_color?: string; stroke_color?: string; stroke_width?: number }) {
    return jsonFetch<BubbleRaw>(`/api/bubbles/${bubbleId}/font`, { method: 'POST', body: JSON.stringify(body) });
  },

  async clearPageBoxes(pageId: number) {
    return jsonFetch<{ removed: number }>(`/api/pages/${pageId}/boxes/clear`, { method: 'POST' });
  },

  async markBoxesDone(pageId: number) {
    return jsonFetch<{ status: string }>(`/api/pages/${pageId}/boxes/done`, { method: 'POST' });
  },

  async renderPage(pageId: number) {
    return jsonFetch<{ status: string; image_url: string }>(`/api/pages/${pageId}/render`, { method: 'POST' });
  },

  async colorizeStatus() {
    return jsonFetch<{ available: boolean }>('/api/colorize/status');
  },

  async colorize(file: File): Promise<Blob> {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/colorize', { method: 'POST', body: form });
    if (!res.ok) throw new Error('Colorization failed');
    return res.blob();
  },

  async findReplaceInChapter(chapterId: string, body: {
    find: string;
    replace: string;
    field?: 'suggested_translation' | 'human_translation' | 'japanese_text';
    case_sensitive?: boolean;
  }): Promise<{ replaced: number; bubble_ids: number[] }> {
    return jsonFetch(`/api/chapters/${chapterId}/find-replace`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  async getChapterAnalytics(chapterId: string): Promise<ChapterAnalyticsRaw> {
    return jsonFetch<ChapterAnalyticsRaw>(`/api/chapters/${chapterId}/analytics`);
  },

  /** The lettering faces: font URL, capitals or not, and size against normal dialogue. */
  /** Everything to look at before this chapter goes out: measured findings and the reviewers'. */
  async getChapterChecks(chapterId: string | number): Promise<ChapterChecks> {
    return jsonFetch(`/api/chapters/${chapterId}/checks`);
  },

  /** Run the five reviewers on one page (needs the local model; takes a minute or more). */
  async reviewPage(pageId: number): Promise<{ findings: CheckFinding[]; pass: boolean | null; seconds: number }> {
    return jsonFetch(`/api/pages/${pageId}/review`, { method: "POST" });
  },

  /** What was painted over the cleaned page: a transparent PNG the size of the page, or null. */
  async getRetouch(pageId: number): Promise<Blob | null> {
    const res = await fetch(`/api/pages/${pageId}/retouch`, { cache: "no-store" });
    if (res.status === 204) return null;
    if (!res.ok) throw await toApiError(res, res.url);
    return res.blob();
  },

  async putRetouch(pageId: number, layer: Blob): Promise<void> {
    const res = await fetch(`/api/pages/${pageId}/retouch`, { method: "PUT", body: layer, headers: { "Content-Type": "image/png" } });
    if (!res.ok) throw await toApiError(res, res.url);
  },

  /** Refill the painted-over area with the eraser; the result lands in the painted layer. */
  async healArea(pageId: number, mask: Blob): Promise<void> {
    const res = await fetch(`/api/pages/${pageId}/heal`, { method: "POST", body: mask, headers: { "Content-Type": "image/png" } });
    if (!res.ok) throw await toApiError(res, res.url);
  },

  async getLevels(pageId: number): Promise<{ black: number; white: number }> {
    return jsonFetch(`/api/pages/${pageId}/levels`);
  },

  async putLevels(pageId: number, levels: { black: number; white: number }): Promise<{ black: number; white: number }> {
    return jsonFetch(`/api/pages/${pageId}/levels`, { method: "PUT", body: JSON.stringify(levels) });
  },

  /** Where the finished page puts each line that follows a balloon's outline (page pixels). */
  async getPageLettering(pageId: number): Promise<{ bubbles: Record<string, PlacedLettering> }> {
    return jsonFetch(`/api/pages/${pageId}/lettering`);
  },

  async getLetteringFaces(): Promise<{ faces: Record<string, LetteringFace> }> {
    return jsonFetch(`/api/lettering/faces`);
  },

  /** Add a .ttf or .otf font to this installation. */
  async uploadFont(file: File): Promise<{ name: string; faces: Record<string, LetteringFace> }> {
    const form = new FormData();
    form.append('file', file, file.name);
    const res = await fetch('/api/lettering/fonts', { method: 'POST', body: form });
    if (!res.ok) throw await toApiError(res, '/api/lettering/fonts');
    return res.json();
  },

  async deleteFont(name: string): Promise<{ faces: Record<string, LetteringFace> }> {
    return jsonFetch(`/api/lettering/fonts/${encodeURIComponent(name)}`, { method: 'DELETE' });
  },

  imageUrl(pageId: number, kind: "original" | "inpainted" | "final" | "art"): string {
    return `/api/images/${pageId}/${kind}`;
  },

  // ── Glossary ─────────────────────────────────────────────────
  async listGlossary(seriesName: string): Promise<GlossaryTermRaw[]> {
    return jsonFetch<GlossaryTermRaw[]>(`/api/projects/${encodeURIComponent(seriesName)}/glossary`);
  },
  async createGlossaryTerm(seriesName: string, body: { source: string; target: string; category?: string; locked?: boolean; notes?: string }) {
    return jsonFetch<GlossaryTermRaw>(`/api/projects/${encodeURIComponent(seriesName)}/glossary`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },
  async updateGlossaryTerm(termId: string | number, patch: Partial<{ source: string; target: string; category: string; locked: boolean; notes: string }>) {
    return jsonFetch<GlossaryTermRaw>(`/api/glossary/${termId}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },
  /** Names and terms the translator added on its own, waiting to be checked. */
  async namesToCheck(seriesName: string): Promise<NameToCheck[]> {
    return jsonFetch(`/api/projects/${encodeURIComponent(seriesName)}/names-to-check`);
  },
  async acceptName(seriesName: string, n: NameToCheck, english?: string): Promise<{ english: string }> {
    return jsonFetch(`/api/projects/${encodeURIComponent(seriesName)}/names-to-check/${n.kind}/${n.id}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ english: english ?? null }),
    });
  },
  async summaries(seriesName: string): Promise<ChapterSummary[]> {
    return jsonFetch(`/api/projects/${encodeURIComponent(seriesName)}/summaries`);
  },
  async saveSummary(seriesName: string, chapterNum: number, summary: string): Promise<ChapterSummary> {
    return jsonFetch(`/api/projects/${encodeURIComponent(seriesName)}/summaries/${chapterNum}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ summary }),
    });
  },
  async writeSummary(chapterId: number): Promise<{ summary: string }> {
    return jsonFetch(`/api/chapters/${chapterId}/summary`, { method: 'POST' });
  },
  async deleteGlossaryTerm(termId: string | number) {
    return jsonFetch<void>(`/api/glossary/${termId}`, { method: "DELETE" });
  },

  // ── Character profiles ───────────────────────────────────────
  async listCharacters(seriesName: string): Promise<CharacterProfileRaw[]> {
    return jsonFetch<CharacterProfileRaw[]>(`/api/projects/${encodeURIComponent(seriesName)}/characters`);
  },
  async createCharacter(seriesName: string, body: {
    name: string;
    role?: string;
    avatar?: string;
    register?: 'military' | 'casual' | 'formal' | 'archaic';
    honorific_policy?: 'keep' | 'omit' | 'localized';
    voice_prompt?: string;
    japanese?: string;
    pronouns?: string;
  }): Promise<CharacterProfileRaw> {
    return jsonFetch<CharacterProfileRaw>(`/api/projects/${encodeURIComponent(seriesName)}/characters`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  async updateCharacter(characterId: string | number, patch: Partial<{
    name: string;
    role: string;
    avatar: string;
    bubble_count: number;
    register: 'military' | 'casual' | 'formal' | 'archaic';
    honorific_policy: 'keep' | 'omit' | 'localized';
    voice_prompt: string;
    japanese: string;
    pronouns: string;
  }>): Promise<CharacterProfileRaw> {
    return jsonFetch<CharacterProfileRaw>(`/api/characters/${characterId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },
  // ── Character index (research use only: docs/LICENSING_TODO.md) ──────────
  async getCharacterIndex(seriesName: string): Promise<CharacterIndexRaw> {
    return jsonFetch(`/api/projects/${encodeURIComponent(seriesName)}/character-index`);
  },
  async indexSeries(seriesName: string): Promise<CharacterIndexRaw & { queued: number }> {
    return jsonFetch(`/api/projects/${encodeURIComponent(seriesName)}/character-index`, { method: 'POST' });
  },
  async pageAppearances(pageId: number): Promise<AppearanceRaw[]> {
    return jsonFetch(`/api/pages/${pageId}/appearances`);
  },
  async nameAppearance(appearanceId: number, body: { character_id?: number | null; new_name?: string; japanese?: string }) {
    return jsonFetch<{ character_id: number | null; named_appearances: number }>(
      `/api/appearances/${appearanceId}/name`, { method: 'POST', body: JSON.stringify(body) });
  },
  /** "Not a character": hidden, and not found again on re-indexing. */
  async dismissAppearance(appearanceId: number): Promise<{ dismissed: number }> {
    return jsonFetch(`/api/appearances/${appearanceId}/dismiss`, { method: 'POST' });
  },
  async characterAppearances(seriesName: string, characterId: number): Promise<CharacterAppearanceRaw[]> {
    return jsonFetch(`/api/projects/${encodeURIComponent(seriesName)}/characters/${characterId}/appearances`);
  },
  async deleteCharacter(characterId: string | number): Promise<void> {
    return jsonFetch<void>(`/api/characters/${characterId}`, { method: 'DELETE' });
  },

  // ── Notifications ─────────────────────────────────────────
  async listNotifications(unread_only = false, limit = 50): Promise<NotificationRaw[]> {
    return jsonFetch<NotificationRaw[]>(`/api/notifications?unread_only=${unread_only}&limit=${limit}`);
  },
  async markNotificationRead(notifId: number) {
    return jsonFetch<NotificationRaw>(`/api/notifications/${notifId}/read`, { method: 'POST' });
  },
  async markAllNotificationsRead() {
    return jsonFetch<{ marked_read: number }>(`/api/notifications/read-all`, { method: 'POST' });
  },
  async deleteNotification(notifId: number) {
    return jsonFetch<void>(`/api/notifications/${notifId}`, { method: 'DELETE' });
  },

  // ── Engine votes (A/B harness + ReviewView) ───────────────
  async recordEngineVote(body: { bubble_id?: number; engine: string; text?: string; chosen?: boolean }) {
    return jsonFetch<EngineVoteRaw>(`/api/engine-votes`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
  async compareEngines(text: string): Promise<{ engine: string; text: string; error: string | null }[]> {
    return jsonFetch('/api/engine-compare', { method: 'POST', body: JSON.stringify({ text }) });
  },
  async getEngineVoteTally(): Promise<Record<string, number>> {
    return jsonFetch<Record<string, number>>(`/api/engine-votes/tally`);
  },

  // ── Feature flags ──────────────────────────────

  // ── Chapter upload ───────────────────────────────────────────
  async uploadChapter(opts: {
    seriesName: string;
    chapterNum: number;
    files: FileList | File[];
    detectionConfidence?: number;
    nmsIou?: number;
  }): Promise<{ chapter_id: number; total_pages: number; status: string }> {
    const form = new FormData();
    form.append("series_name", opts.seriesName);
    form.append("chapter_num", String(opts.chapterNum));
    if (opts.detectionConfidence !== undefined) form.append("detection_confidence", String(opts.detectionConfidence));
    if (opts.nmsIou !== undefined) form.append("nms_iou_threshold", String(opts.nmsIou));
    Array.from(opts.files).forEach((f) => form.append("files", f, f.name));

    const res = await fetch("/api/chapters/upload", { method: "POST", body: form });
    if (!res.ok) {
      throw await toApiError(res, "/api/chapters/upload");
    }
    return res.json();
  },

  // ── Review queue ─────────────────────────────────────────────
  async listReviewQueue(opts?: {
    model_kind?: string;
    chapter_id?: number;
    project_id?: number;
    series_name?: string;
    status?: string;
    limit?: number;
  }): Promise<ReviewItemRaw[]> {
    const params = new URLSearchParams();
    if (opts?.model_kind)  params.set('model_kind', opts.model_kind);
    if (opts?.chapter_id)  params.set('chapter_id', String(opts.chapter_id));
    if (opts?.project_id)  params.set('project_id', String(opts.project_id));
    if (opts?.series_name) params.set('series_name', opts.series_name);
    if (opts?.status)      params.set('status', opts.status);
    if (opts?.limit)       params.set('limit', String(opts.limit));
    const qs = params.toString() ? `?${params}` : '';
    return jsonFetch<ReviewItemRaw[]>(`/api/review-queue${qs}`);
  },

  async getReviewQueueStats(model_kind?: string): Promise<ReviewQueueStatsRaw> {
    const qs = model_kind ? `?model_kind=${model_kind}` : '';
    return jsonFetch<ReviewQueueStatsRaw>(`/api/review-queue/stats${qs}`);
  },

  async resolveReviewItem(itemId: number, status: 'corrected' | 'dismissed', payload?: Record<string, unknown>): Promise<ReviewItemRaw> {
    return jsonFetch<ReviewItemRaw>(`/api/review-queue/${itemId}/resolve`, {
      method: 'POST',
      body: JSON.stringify({ status, payload }),
    });
  },

};

export interface ReviewItemRaw {
  id: number;
  model_kind: string;
  bubble_id: number | null;
  page_id: number | null;
  chapter_id: number | null;
  page_num: number | null;
  series_name: string | null;
  priority: number;
  status: string;
  reason: string | null;
  payload: Record<string, unknown> | null;
  created_at: string | null;
  resolved_at: string | null;
  bbox: [number, number, number, number] | null;
  detection_confidence: number | null;
  inpaint_score: number | null;
}

export interface ReviewQueueStatsRaw {
  total_open: number;
  by_model_kind: Record<string, number>;
  by_reason: Record<string, number>;
}

export interface ChapterAnalyticsRaw {
  chapter_id: number;
  total_bubbles: number;
  reviewed_bubbles: number;
  accepted_bubbles: number;
  acceptance_rate: number;
  avg_quality_score: number | null;
  quality_distribution: { low: number; medium: number; high: number; excellent: number };
  top_discrepancies: { suggested: string; human: string; frequency: number }[];
}

export interface NotificationRaw {
  id: number;
  kind: string;
  title: string;
  body: string;
  project_id: number | null;
  chapter_id: number | null;
  read: boolean;
  created_at: string;
}

export interface EngineVoteRaw {
  id: number;
  bubble_id: number | null;
  engine: string;
  text: string;
  chosen: boolean;
  created_at: string;
}

export interface AppearanceRaw {
  id: number; x1: number; y1: number; x2: number; y2: number; page_id: number; chapter_id: number;
  character_id: number | null; name: string | null; is_reference: boolean; distance: number | null; crop_url: string;
}

export interface CharacterAppearanceRaw extends AppearanceRaw {
  chapter_num: number; page_num: number; lines: { japanese: string; english: string }[];
}

export interface CharacterIndexRaw {
  available: boolean;
  chapters: { chapter_id: number; chapter_num: number; total_pages: number; status: string; pages_done: number; error: string | null }[];
  appearances: number;
  characters: Record<string, { appearances: number; first_chapter: number; first_page: number; first_chapter_id: number; first_page_id: number }>;
}

export interface CharacterProfileRaw {
  id: number;
  project_id: number;
  name: string;
  role: string;
  avatar: string;
  bubble_count: number;
  register: 'military' | 'casual' | 'formal' | 'archaic';
  honorific_policy: 'keep' | 'omit' | 'localized';
  voice_prompt: string;
  japanese?: string;
  pronouns?: string;
  created_at: string;
  updated_at: string;
}

export interface GlossaryTermRaw {
  id: number;
  project_id: number;
  source: string;
  target: string;
  category: string;
  locked: boolean;
  notes: string | null;
  chapter_first_seen: number | null;
  occurrences: number;
  created_at: string;
  updated_at: string;
}

/** One box's English as the server letters it inside the balloon; box and text say what it was made for. */
export type PlacedLettering = {
  box: [number, number, number, number]; text: string; face: string | null; font_size: number | null;
  bold: boolean; size: number; lines: { text: string; x: number; y: number }[];
};

export type CheckFinding = {
  check: string; role: "translator" | "proofreader" | "cleaner" | "typesetter" | "quality"; severity: "fix" | "look";
  page_id: number; page_num: number; bubble_id: number | null; box: [number, number, number, number] | null;
  message: string; source?: "measured" | "reviewer";
};
export type ChapterChecks = { findings: CheckFinding[]; pages_reviewed: number; fix: number; look: number };

export type SetupStatus = {
  version: string; installed: boolean; ready: boolean;
  models: { ready: boolean; missing_mb: number; characters_ready: boolean; characters_mb: number;
    download: { running: boolean; done_bytes: number; total_bytes: number; file: string; error: string } };
  translator: { base_url: string; model: string; vision: boolean; has_key: boolean; reachable: boolean;
    kind: 'service' | 'local' | 'ollama' | 'ollama-empty' | 'none';
    ollama: null | { running: boolean; models: { name: string; size_gb: number }[]; model: string | null; recommended: string;
      pull: { running: boolean; model: string; completed: number; total: number; status: string; error: string } } };
};
