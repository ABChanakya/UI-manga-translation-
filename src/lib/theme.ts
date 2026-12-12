/** Light or dark mode, remembered in this browser. index.html applies it before the first paint. */
import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'utsushi-theme';

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* private mode: it still applies for this visit */ }
  window.dispatchEvent(new CustomEvent('utsushi:theme', { detail: theme }));
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, set] = useState<Theme>(currentTheme);
  useEffect(() => {
    const on = () => set(currentTheme());
    window.addEventListener('utsushi:theme', on);
    return () => window.removeEventListener('utsushi:theme', on);
  }, []);
  return [theme, setTheme];
}
