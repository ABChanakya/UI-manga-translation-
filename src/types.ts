export type View = 'home' | 'projects' | 'review' | 'export';

export interface Project {
  id: string;
  title: string;
  lastActivity: string;
  acceptanceRate: number;
  status: 'In Progress' | 'Needs Review' | 'Ready';
  chapters: number;
  image: string;
}

export interface Chapter {
  id: string;
  number: number;
  pages: number;
  bubbles: number;
  status: 'Processing' | 'In Progress' | 'Complete';
  image: string;
  reviewedCount?: number;
}

export interface Bubble {
  id: string;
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
