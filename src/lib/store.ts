import type React from 'react';
import { create } from 'zustand';
import { Project, Chapter } from '../types';
import { api, type Account } from './api';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
}

/** One entry in the tool button's menu. */
export interface Tool {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' }>;
  run: () => void;
  disabled?: boolean;
  hint?: string;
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
  toasts: Toast[];
  addToast: (type: ToastType, message: string, description?: string) => void;
  removeToast: (id: string) => void;
  modal: ModalConfig | null;
  showModal: (config: ModalConfig) => void;
  hideModal: () => void;

  projects: Project[];
  setProjects: (projects: Project[]) => void;
  chapters: Chapter[];
  isLoading: boolean;
  loadError: string | null;
  account: Account | null;
  accountLoaded: boolean;
  loadAccount: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  setPasswordWithLink: (token: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sessionExpired: () => void;
  loadProjects: () => Promise<void>;
  loadChapters: (seriesName: string) => Promise<void>;

  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  activeChapter: Chapter | null;
  setActiveChapter: (chapter: Chapter | null) => void;

  // Tools the current screen adds to the tool button
  pageTools: Tool[];
  setPageTools: (tools: Tool[]) => void;
}

export const useStore = create<AppState>()((set) => ({
  toasts: [],
  addToast: (type, message, description) => {
    const id = Math.random().toString(36).slice(2, 9);
    set((state) => ({ toasts: [...state.toasts, { id, type, message, description }] }));
    setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })), 5000);
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
  modal: null,
  showModal: (config) => set({ modal: config }),
  hideModal: () => set({ modal: null }),

  projects: [],
  setProjects: (projects) => set({ projects }),
  chapters: [],
  isLoading: false,
  loadError: null,
  account: null,
  accountLoaded: false,
  loadAccount: async () => {
    try {
      const { account } = await api.session();
      set({ account, accountLoaded: true });
    } catch {
      set({ account: null, accountLoaded: true });
    }
  },
  signIn: async (email, password) => {
    const account = await api.login(email, password);
    set({ account });
  },
  setPasswordWithLink: async (token, password) => {
    const account = await api.setPasswordWithLink(token, password);
    set({ account, accountLoaded: true });
  },
  signOut: async () => {
    await api.logout().catch(() => undefined);
    set({ account: null, projects: [], chapters: [] });
  },
  sessionExpired: () => set({ account: null, projects: [], chapters: [] }),
  loadProjects: async () => {
    set({ isLoading: true, loadError: null });
    try {
      const projects = await api.listProjects();
      set({ projects, isLoading: false });
    } catch (e) {
      set({ isLoading: false, loadError: (e as Error).message });
    }
  },
  loadChapters: async (seriesName) => {
    set({ isLoading: true, loadError: null });
    try {
      const chapters = await api.getProjectChapters(seriesName);
      set({ chapters, isLoading: false });
    } catch (e) {
      set({ isLoading: false, loadError: (e as Error).message });
    }
  },

  activeProject: null,
  setActiveProject: (project) => set({ activeProject: project }),
  activeChapter: null,
  setActiveChapter: (chapter) => set({ activeChapter: chapter }),

  pageTools: [],
  setPageTools: (tools) => set({ pageTools: tools }),
}));
