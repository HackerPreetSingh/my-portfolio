import { DOCUMENT, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const THEME_COLOR: Record<Theme, string> = { dark: '#0a0f1e', light: '#f6f7fb' };

/**
 * Light/dark theme.
 * The initial theme is applied by the inline script in index.html (no flash).
 * Switching animates a circular reveal from the click point (View Transitions API),
 * falls back to a colour cross-fade, and is instant with prefers-reduced-motion.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly theme = signal<Theme>(this.readInitial());

  constructor() {
    if (!this.isBrowser) return;
    this.syncMeta(this.theme());
    // Follow the OS setting until the visitor picks a theme explicitly.
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
      if (!this.stored()) this.apply(e.matches ? 'light' : 'dark', false);
    });
  }

  toggle(origin?: { x: number; y: number }): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    const root = this.doc.documentElement;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startViewTransition = (this.doc as any).startViewTransition?.bind(this.doc);

    if (reduceMotion) return this.apply(next);

    if (!startViewTransition) {
      root.classList.add('theme-fade');
      this.apply(next);
      setTimeout(() => root.classList.remove('theme-fade'), 500);
      return;
    }

    const x = origin?.x ?? innerWidth - 48;
    const y = origin?.y ?? 34;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transition = startViewTransition(() => this.apply(next));
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => { /* transition skipped, theme already applied */ });
  }

  private apply(theme: Theme, persist = true): void {
    this.doc.documentElement.setAttribute('data-theme', theme);
    this.theme.set(theme);
    this.syncMeta(theme);
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* private mode */ }
    }
  }

  private syncMeta(theme: Theme): void {
    this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  }

  private stored(): Theme | null {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch { return null; }
  }

  private readInitial(): Theme {
    const attr = this.doc.documentElement.getAttribute('data-theme');
    return attr === 'light' ? 'light' : 'dark';
  }
}
