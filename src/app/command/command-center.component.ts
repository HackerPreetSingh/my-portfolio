import {
  ChangeDetectionStrategy, Component, DOCUMENT, ElementRef, computed, effect, inject, signal, viewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { CommandService } from '../core/command.service';
import { ContentService } from '../core/content.service';
import { ThemeService } from '../core/theme.service';
import { AnalyticsService } from '../core/analytics.service';
import { assetUrl } from '../core/content-merge';
import { IconComponent } from '../shared/icon.component';
import { TerminalContext, TerminalEffect, complete, runCommand } from './terminal-commands';

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: string;
  keywords: string;
  run: () => void;
}

interface TermLine { kind: 'in' | 'out' | 'err'; text: string; }

/** Command palette (⌘K) and terminal (`). Lazy-loaded on first open. */
@Component({
  selector: 'app-command-center',
  imports: [IconComponent],
  templateUrl: './command-center.component.html',
  styleUrl: './command-center.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()' },
})
export class CommandCenterComponent {
  protected readonly command = inject(CommandService);
  private readonly content = inject(ContentService);
  private readonly theme = inject(ThemeService);
  private readonly analytics = inject(AnalyticsService);
  private readonly router = inject(Router);
  private readonly doc = inject(DOCUMENT);

  private readonly paletteInput = viewChild<ElementRef<HTMLInputElement>>('paletteInput');
  private readonly termInput = viewChild<ElementRef<HTMLInputElement>>('termInput');
  private readonly termScroll = viewChild<ElementRef<HTMLElement>>('termScroll');

  // ---------- palette ----------
  protected readonly query = signal('');
  protected readonly activeIndex = signal(0);

  private readonly items = computed<PaletteItem[]>(() => {
    const profile = this.content.profile();
    const items: PaletteItem[] = [
      ...this.content.visibleSections().map(s => ({
        id: `go-${s.id}`, group: 'Go to', label: s.label, icon: 'arrow-right', keywords: `section ${s.id}`,
        run: () => this.navigate(`/#${s.id}`),
      })),
      { id: 'go-api', group: 'Go to', label: 'API docs', hint: '/api', icon: 'braces', keywords: 'api json rest developer endpoints', run: () => this.navigate('/api') },
      { id: 'go-top', group: 'Go to', label: 'Top of page', icon: 'arrow-up', keywords: 'home hero top start', run: () => this.navigate('/') },
      ...this.content.projects().map(p => ({
        id: `p-${p.id}`, group: 'Projects', label: p.title, hint: p.techStack.slice(0, 3).join(' · '), icon: 'code',
        keywords: `${p.summary} ${p.techStack.join(' ')} case study architecture`, run: () => this.navigate(`/projects/${p.id}`),
      })).filter(i => i.label),
      ...this.content.experience().map(e => ({
        id: `w-${e.id}`, group: 'Experience', label: `${e.role} @ ${e.company}`, hint: e.techStack.slice(0, 3).join(' · '), icon: 'briefcase',
        keywords: `${e.company} ${e.techStack.join(' ')} job work case study architecture`, run: () => this.navigate(`/work/${e.id}`),
      })),
      ...(profile.resumeLink ? [{ id: 'l-resume', group: 'Links', label: 'Resume', icon: 'file', keywords: 'cv pdf download', run: () => this.open(assetUrl(profile.resumeLink)) }] : []),
      ...profile.socials.map(s => ({ id: `l-${s.platform}`, group: 'Links', label: s.label, icon: s.platform, keywords: s.url, run: () => this.open(s.url) })),
      { id: 'a-terminal', group: 'Actions', label: 'Open terminal', hint: '`', icon: 'terminal', keywords: 'shell cli console bash', run: () => this.command.open('terminal') },
      { id: 'a-theme', group: 'Actions', label: `Switch to ${this.theme.theme() === 'dark' ? 'light' : 'dark'} theme`, icon: this.theme.theme() === 'dark' ? 'sparkles' : 'star', keywords: 'theme dark light mode appearance', run: () => this.switchTheme('toggle') },
      { id: 'a-contact', group: 'Actions', label: 'Contact / hire Hempreet', icon: 'send', keywords: 'email message hire job recruiter', run: () => this.navigate('/#contact') },
      { id: 'a-copy', group: 'Actions', label: 'Copy link to this site', icon: 'copy', keywords: 'share url', run: () => { navigator.clipboard?.writeText('https://singh-hempreet.web.app/'); this.close(); } },
    ];
    return items;
  });

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.items();
    const words = q.split(/\s+/);
    return this.items()
      .map(i => ({ i, hay: `${i.label} ${i.group} ${i.keywords}`.toLowerCase(), label: i.label.toLowerCase() }))
      .filter(x => words.every(w => x.hay.includes(w)))
      .sort((a, b) => Number(b.label.startsWith(q)) - Number(a.label.startsWith(q)))
      .map(x => x.i);
  });

  protected readonly groups = computed(() => {
    const map = new Map<string, { item: PaletteItem; index: number }[]>();
    this.results().forEach((item, index) => map.set(item.group, [...(map.get(item.group) ?? []), { item, index }]));
    return [...map].map(([name, entries]) => ({ name, entries }));
  });

  // ---------- terminal ----------
  protected readonly lines = signal<TermLine[]>([]);
  protected readonly termValue = signal('');
  protected readonly prompt = 'hempreet@portfolio:~$';
  private readonly history: string[] = [];
  private historyIndex = -1;
  private greeted = false;

  private readonly ctx = computed<TerminalContext>(() => ({
    profile: this.content.profile(),
    experience: this.content.experience(),
    projects: this.content.projects(),
    skills: this.content.skills(),
    education: this.content.education(),
    awards: this.content.awards(),
    certifications: this.content.certifications(),
    testimonials: this.content.testimonials(),
    sections: this.content.visibleSections(),
    resumeUrl: assetUrl(this.content.profile().resumeLink),
  }));

  private lastFocus: HTMLElement | null = null;

  constructor() {
    // Focus management + greeting whenever a mode opens.
    effect(() => {
      const mode = this.command.mode();
      if (!mode) return;
      this.lastFocus ??= this.doc.activeElement as HTMLElement | null;
      this.doc.body.style.overflow = 'hidden';
      if (mode === 'palette') { this.query.set(''); this.activeIndex.set(0); }
      if (mode === 'terminal' && !this.greeted) { this.greeted = true; this.print(runCommand('neofetch', this.ctx()).lines); this.print(['', 'Type "help" to see what I can do. Try: ls projects, cat about.txt, sudo hire hempreet'], 'out'); }
      this.analytics.event(mode === 'palette' ? 'palette_open' : 'terminal_open');
      setTimeout(() => (mode === 'palette' ? this.paletteInput() : this.termInput())?.nativeElement.focus(), 30);
    });
  }

  protected close(): void {
    if (!this.command.mode()) return;
    this.command.close();
    this.doc.body.style.overflow = '';
    this.lastFocus?.focus?.();
    this.lastFocus = null;
  }

  // ---------- palette handlers ----------
  protected onQuery(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
  }

  protected onPaletteKey(e: KeyboardEvent): void {
    const n = this.results().length;
    if (e.key === 'ArrowDown') { e.preventDefault(); this.activeIndex.set(n ? (this.activeIndex() + 1) % n : 0); this.scrollActive(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.activeIndex.set(n ? (this.activeIndex() - 1 + n) % n : 0); this.scrollActive(); }
    else if (e.key === 'Enter') { e.preventDefault(); this.runItem(this.results()[this.activeIndex()]); }
    else if (e.key === '>' && !this.query()) { e.preventDefault(); this.command.open('terminal'); }
  }

  protected runItem(item: PaletteItem | undefined): void {
    if (!item) return;
    this.analytics.event('palette_select', { label: item.id });
    item.run();
  }

  private scrollActive(): void {
    setTimeout(() => this.doc.getElementById(`cmd-opt-${this.activeIndex()}`)?.scrollIntoView({ block: 'nearest' }));
  }

  // ---------- terminal handlers ----------
  protected onTermKey(e: KeyboardEvent): void {
    if (e.key === 'Enter') { e.preventDefault(); this.execute(this.termValue()); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.walkHistory(-1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); this.walkHistory(1); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const { line, options } = complete(this.termValue(), this.ctx());
      this.termValue.set(line);
      if (options.length) this.print([options.join('   ')], 'out', this.termValue());
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); this.lines.set([]); }
  }

  private walkHistory(step: number): void {
    if (!this.history.length) return;
    this.historyIndex = this.historyIndex === -1 ? this.history.length : this.historyIndex;
    this.historyIndex = Math.min(this.history.length, Math.max(0, this.historyIndex + step));
    this.termValue.set(this.history[this.historyIndex] ?? '');
  }

  private execute(line: string): void {
    this.termValue.set('');
    this.historyIndex = -1;
    if (line.trim()) this.history.push(line.trim());
    const result = runCommand(line, this.ctx(), this.history.slice(0, -1));
    this.lines.update(l => [...l, { kind: 'in', text: line }]);
    const isError = /not found|cannot|No such|denied|usage:|not in the sudoers/.test(result.lines[0] ?? '');
    this.print(result.lines, isError ? 'err' : 'out');
    if (line.trim()) this.analytics.event('terminal_command', { label: line.trim().split(/\s+/)[0].toLowerCase() });
    if (result.effect) this.apply(result.effect);
  }

  private print(text: string[], kind: TermLine['kind'] = 'out', echo?: string): void {
    if (echo !== undefined) this.lines.update(l => [...l, { kind: 'in', text: echo }]);
    if (text.length) this.lines.update(l => [...l, ...text.map(t => ({ kind, text: t }))]);
    setTimeout(() => { const el = this.termScroll()?.nativeElement; if (el) el.scrollTop = el.scrollHeight; });
  }

  private async apply(effect: TerminalEffect): Promise<void> {
    switch (effect.type) {
      case 'navigate': setTimeout(() => this.navigate(effect.url), 600); break;
      case 'open': this.open(effect.url, false); break;
      case 'theme': this.switchTheme(effect.value); break;
      case 'clear': this.lines.set([]); break;
      case 'exit': this.close(); break;
      case 'fetch': {
        try {
          let res = await fetch(effect.url);
          if (!(res.headers.get('content-type') ?? '').includes('json')) res = await fetch(`${effect.url.replace(/\/v1\/?$/, '/v1/index')}.json`);
          const text = await res.text();
          let pretty = text;
          try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch { /* not JSON */ }
          const all = pretty.split('\n');
          this.print([`HTTP ${res.status} ${res.ok ? 'OK' : ''}`.trim(), ...all.slice(0, 60), ...(all.length > 60 ? [`… ${all.length - 60} more lines. Full response: ${effect.url}`] : [])], res.ok ? 'out' : 'err');
        } catch {
          this.print(['curl: could not reach the API'], 'err');
        }
        break;
      }
    }
  }

  // ---------- shared actions ----------
  private navigate(url: string): void {
    this.close();
    const [path, fragment] = url.split('#');
    const onHome = this.router.url.split(/[?#]/)[0] === '/';
    if ((path === '/' || path === '') && onHome) {
      const el = fragment ? this.doc.getElementById(fragment) : null;
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      history.replaceState(null, '', fragment ? `#${fragment}` : '/');
    } else {
      this.router.navigate([path || '/'], { fragment: fragment || undefined });
    }
  }

  private open(url: string, closeAfter = true): void {
    if (url) window.open(url, '_blank', 'noopener');
    if (closeAfter) this.close();
  }

  private switchTheme(value: 'light' | 'dark' | 'toggle'): void {
    if (value === 'toggle' || value !== this.theme.theme()) this.theme.toggle({ x: innerWidth / 2, y: innerHeight / 2 });
    if (this.command.mode() === 'palette') this.close();
  }
}
