import { DOCUMENT, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type CommandMode = 'palette' | 'terminal';

/**
 * Opens the command palette (⌘K / Ctrl K, or "/") and the terminal (`~` or from the palette).
 * The UI itself is lazy-loaded the first time it opens, so it costs nothing until used.
 */
@Injectable({ providedIn: 'root' })
export class CommandService {
  readonly mode = signal<CommandMode | null>(null);
  /** Becomes true once, the first time anything opens (triggers the lazy load). */
  readonly loaded = signal(false);
  readonly isMac = isPlatformBrowser(inject(PLATFORM_ID)) && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  private readonly doc = inject(DOCUMENT);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    this.doc.addEventListener('keydown', e => {
      const typing = (e.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable="true"]');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); this.toggle('palette'); }
      else if (!typing && !this.mode() && e.key === '/') { e.preventDefault(); this.open('palette'); }
      else if (!typing && !this.mode() && (e.key === '`' || e.key === '~')) { e.preventDefault(); this.open('terminal'); }
    });
  }

  open(mode: CommandMode): void {
    this.loaded.set(true);
    this.mode.set(mode);
  }

  toggle(mode: CommandMode): void {
    this.mode() === mode ? this.close() : this.open(mode);
  }

  close(): void {
    this.mode.set(null);
  }
}
