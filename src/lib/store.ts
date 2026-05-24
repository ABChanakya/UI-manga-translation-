import { create } from 'zustand';
import { Project, Chapter, Bubble } from '../types';
import { PROJECTS as INITIAL_PROJECTS, CHAPTERS as INITIAL_CHAPTERS, BUBBLES as INITIAL_BUBBLES } from '../constants';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
}

interface ModalConfig {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  variant?: 'danger' | 'primary';
}

interface AppState {
  // UI State
  toasts: Toast[];
  addToast: (type: ToastType, message: string, description?: string) => void;
  removeToast: (id: string) => void;
  modal: ModalConfig | null;
  showModal: (config: ModalConfig) => void;
  hideModal: () => void;

  // Data State
  projects: Project[];
  setProjects: (projects: Project[]) => void;
  chapters: Chapter[];
  setChapters: (chapters: Chapter[]) => void;
  bubbles: Bubble[];
  setBubbles: (bubbles: Bubble[]) => void;
  updateBubble: (id: string, updates: Partial<Bubble>) => void;

  // Active Context
  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  activeChapter: Chapter | null;
  setActiveChapter: (chapter: Chapter | null) => void;
  activeBubbleId: string | null;
  setActiveBubbleId: (id: string | null) => void;

  // Editor State
  canvasTool: 'select' | 'rect' | 'poly' | 'delete';
  setCanvasTool: (tool: 'select' | 'rect' | 'poly' | 'delete') => void;
  viewMode: 'original' | 'inpainted' | 'final';
  setViewMode: (mode: 'original' | 'inpainted' | 'final') => void;

  // New multi-persona properties from the roadmap design spec
  userMode: 'studio' | 'reader';
  setUserMode: (mode: 'studio' | 'reader') => void;
  activeTheme: 'ink' | 'neon' | 'volt';
  setActiveTheme: (theme: 'ink' | 'neon' | 'volt') => void;

  // Operational Workspace settings
  density: 'compact' | 'comfortable' | 'spacious';
  setDensity: (density: 'compact' | 'comfortable' | 'spacious') => void;
  halftoneIntensity: number; // 0 to 100
  setHalftoneIntensity: (intensity: number) => void;
  reduceMotion: boolean;
  setReduceMotion: (reduceMotion: boolean) => void;
  displayFont: string;
  setDisplayFont: (font: string) => void;
  sfxFont: string;
  setSfxFont: (font: string) => void;

  // Global Command Palette control
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  // Character Roster Drawer state
  isCharacterDrawerOpen: boolean;
  setCharacterDrawerOpen: (open: boolean) => void;
  characterProfiles: {
    id: string;
    name: string;
    role: string;
    avatar: string;
    bubbleCount: number;
    register: 'military' | 'casual' | 'formal' | 'archaic';
    honorificPolicy: 'keep' | 'omit' | 'localized';
    voicePrompt: string;
  }[];
  updateCharacterProfile: (id: string, updates: Partial<{
    register: 'military' | 'casual' | 'formal' | 'archaic';
    honorificPolicy: 'keep' | 'omit' | 'localized';
    voicePrompt: string;
  }>) => void;

  // Onboarding Tour state
  isTourActive: boolean;
  setTourActive: (active: boolean) => void;
  tourStep: number;
  setTourStep: (step: number) => void;
}

export const useStore = create<AppState>((set) => ({
  toasts: [],
  addToast: (type, message, description) => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, type, message, description }],
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3000);
  },
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
    
  modal: null,
  showModal: (config) => set({ modal: config }),
  hideModal: () => set({ modal: null }),

  projects: INITIAL_PROJECTS,
  setProjects: (projects) => set({ projects }),
  chapters: INITIAL_CHAPTERS,
  setChapters: (chapters) => set({ chapters }),
  bubbles: INITIAL_BUBBLES,
  setBubbles: (bubbles) => set({ bubbles }),
  updateBubble: (id, updates) => set((state) => ({
    bubbles: state.bubbles.map((b) => b.id === id ? { ...b, ...updates } : b)
  })),

  activeProject: null,
  setActiveProject: (project) => set({ activeProject: project }),
  activeChapter: null,
  setActiveChapter: (chapter) => set({ activeChapter: chapter }),
  activeBubbleId: '019',
  setActiveBubbleId: (id) => set({ activeBubbleId: id }),

  canvasTool: 'select',
  setCanvasTool: (tool) => set({ canvasTool: tool }),
  viewMode: 'final',
  setViewMode: (mode) => set({ viewMode: mode }),

  userMode: 'studio',
  setUserMode: (userMode) => set({ userMode }),
  activeTheme: 'ink',
  setActiveTheme: (activeTheme) => set({ activeTheme }),

  // Operational Workspace settings values
  density: 'comfortable',
  setDensity: (density) => set({ density }),
  halftoneIntensity: 4,
  setHalftoneIntensity: (halftoneIntensity) => set({ halftoneIntensity }),
  reduceMotion: false,
  setReduceMotion: (reduceMotion) => set({ reduceMotion }),
  displayFont: 'Space Grotesk',
  setDisplayFont: (displayFont) => set({ displayFont }),
  sfxFont: 'Permanent Marker',
  setSfxFont: (sfxFont) => set({ sfxFont }),

  isCommandPaletteOpen: false,
  setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),

  isCharacterDrawerOpen: false,
  setCharacterDrawerOpen: (isCharacterDrawerOpen) => set({ isCharacterDrawerOpen }),
  characterProfiles: [
    {
      id: 'guts',
      name: 'Guts',
      role: 'The Black Swordsman',
      avatar: '⚔️',
      bubbleCount: 84,
      register: 'archaic',
      honorificPolicy: 'omit',
      voicePrompt: 'Gritty, deep, battle-weary tone. Uses blunt, heavy prose with archaic undertones. Avoid modern colloquialisms.'
    },
    {
      id: 'griffith',
      name: 'Griffith',
      role: 'Falcon of Light',
      avatar: '🦅',
      bubbleCount: 42,
      register: 'formal',
      honorificPolicy: 'keep',
      voicePrompt: 'Ethereal, high-status, hypnotic, and majestic. Flawlessly elegant, precise vocabulary with subtle authority.'
    },
    {
      id: 'casca',
      name: 'Casca',
      role: 'Band of the Falcon Commander',
      avatar: '🛡️',
      bubbleCount: 47,
      register: 'military',
      honorificPolicy: 'keep',
      voicePrompt: 'Commanding, protective, disciplined, and alert. Confident martial cadence, emotionally intense but focused.'
    },
    {
      id: 'puck',
      name: 'Puck',
      role: 'Elven Restorer',
      avatar: '🧚',
      bubbleCount: 58,
      register: 'casual',
      honorificPolicy: 'localized',
      voicePrompt: 'Hyperactive, comic-relief, breaking the fourth wall. High-pitched, enthusiastic energy, colloquial and cheerful.'
    }
  ],
  updateCharacterProfile: (id, updates) => set((state) => ({
    characterProfiles: state.characterProfiles.map((char) => 
      char.id === id ? { ...char, ...updates } : char
    )
  })),

  // Initial Onboarding state - auto triggers if not done before
  isTourActive: !localStorage.getItem('yomu-onboarding-completed'),
  setTourActive: (isTourActive) => {
    if (!isTourActive) {
      localStorage.setItem('yomu-onboarding-completed', 'true');
    }
    set({ isTourActive, tourStep: 0 });
  },
  tourStep: 0,
  setTourStep: (tourStep) => set({ tourStep }),
}));
