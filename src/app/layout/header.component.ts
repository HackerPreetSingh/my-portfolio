import {
  ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, effect, inject, input, signal
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { CommandService } from '../core/command.service';
import { ContentService } from '../core/content.service';
import { ThemeService } from '../core/theme.service';
import { IconComponent } from '../shared/icon.component';
import { SectionLink } from '../sections';
import { assetUrl } from '../core/content-merge';

@Component({
  selector: 'app-header',
  imports: [IconComponent, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.scrolled]': 'scrolled()',
    '[class.menu-open]': 'menuOpen()',
    '(window:keydown.escape)': 'menuOpen.set(false)',
  },
})
export class HeaderComponent {
  readonly sections = input.required<SectionLink[]>();

  protected readonly theme = inject(ThemeService);
  protected readonly command = inject(CommandService);
  private readonly router = inject(Router);
  /** Path of the current page, e.g. "/" or "/api". */
  protected readonly path = signal('/');
  protected readonly profile = inject(ContentService).profile;
  protected readonly resume = computed(() => assetUrl(this.profile().resumeLink));
  protected readonly initials = computed(() =>
    this.profile().name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase());

  protected readonly active = signal('');
  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);

  private readonly doc = inject(DOCUMENT);
  private spy?: IntersectionObserver;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const onScroll = () => this.scrolled.set(window.scrollY > 8);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => { window.removeEventListener('scroll', onScroll); this.spy?.disconnect(); });

      // Scroll-spy: the section crossing the middle band of the viewport is "active".
      this.spy = new IntersectionObserver(entries => {
        for (const e of entries) if (e.isIntersecting) this.active.set(e.target.id === 'home' ? '' : e.target.id);
      }, { rootMargin: '-45% 0px -50% 0px' });
      this.observeSections();
    });

    this.router.events.subscribe(e => {
      if (e instanceof NavigationEnd) {
        this.path.set(e.urlAfterRedirects.split(/[?#]/)[0] || '/');
        this.menuOpen.set(false);
        if (this.path() !== '/') this.active.set('');
        queueMicrotask(() => this.observeSections());
      }
    });

    // Re-observe when the list of sections changes (content loaded from Firestore).
    effect(() => { this.sections(); queueMicrotask(() => this.observeSections()); });

    // Lock page scroll while the mobile menu is open.
    effect(() => this.doc.body.style.overflow = this.menuOpen() ? 'hidden' : '');
  }

  protected go(event: Event, id: string): void {
    event.preventDefault();
    this.menuOpen.set(false);
    if (this.path() !== '/') {          // on another page: go home, then to the section
      this.router.navigate(['/'], { fragment: id || undefined });
      return;
    }
    const target = id ? this.doc.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, '', id ? `#${id}` : location.pathname);
  }

  protected toggleTheme(event: MouseEvent): void {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.theme.toggle({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  }

  private observeSections(): void {
    if (!this.spy) return;
    this.spy.disconnect();
    for (const id of ['home', ...this.sections().map(s => s.id)]) {
      const el = this.doc.getElementById(id);
      if (el) this.spy.observe(el);
    }
  }
}
