export type View = 'home' | 'projects' | 'review' | 'export';

export interface Project {
  id: string;
  title: string;
  lastActivity: string;
  acceptanceRate: number;
  status: 'In Progress' | 'Needs Review' | 'Ready';
  chapters: number;
  cover: string | null;
  // Optional metadata returned by the backend.
  synopsis?: string | null;
  demographics?: string | null;
  release_year?: number | null;
  tags?: string[];
}

export interface Chapter {
  id: string;
  number: number;
  pages: number;
  bubbles: number;
  status: 'Processing' | 'In Progress' | 'Complete';
  /** Imported, waiting for the chapters before it to be translated. */
  queued?: boolean;
  reviewedCount?: number;
}

export interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** How the lettering specialist (trained on a professional English edition) would letter a line. */
export interface LetteringPlan {
  action: 'same' | 'moved' | 'split' | 'merged' | 'keep_japanese';
  boxes: number[][];            // where the English would go, page pixels
  size?: number;                // relative to normal dialogue
  caps?: boolean;
  on_art?: boolean;
  with_bubble?: number | null;  // merged: the line whose caption carries this one
}

export interface Bubble {
  id: string;
  box: Box;
  kind: string;
  fontSize?: number | null;
  fontFamily?: string | null;
  fontBold?: boolean;
  fontItalic?: boolean;
  fontColor?: string | null;   // #rrggbb; black when unset
  strokeColor?: string | null; // the outline around the letters; white when unset
  strokeWidth?: number | null; // pixels on the page; 1 when unset, 0 is none
  rotation?: number;          // degrees clockwise about the centre
  keepJapanese?: boolean;     // left in Japanese: not erased, not lettered
  sfxStyle?: 'series' | 'subtitle' | 'replace' | 'keep';   // a sound effect: as the series says, or this box's choice
  unsure?: boolean;           // flagged for the proofreader
  question?: string;          // what the translator is unsure about
  sfxPlace?: { x: number | null; y: number | null; rotation: number; scale: number };   // a sound effect's subtitle: where it was put
  sfxMatch?: { family: string; english: string | null; meaning: string | null; score: number; trusted: boolean; read: string } | null;
  hasOwnEnglish?: boolean;    // a person wrote this box's English
  plan?: LetteringPlan | null; // the lettering specialist's suggestion
  sourceText: string;
  translation: string;
  notes?: string;
  confidence: number;
  status: 'ok' | 'active' | 'fix';
  type: 'bubble' | 'narration' | 'thought';
  shape: 'ellipse' | 'rect' | 'polygon';
  top: string;
  left: string;
  width: string;
  height: string;
}
