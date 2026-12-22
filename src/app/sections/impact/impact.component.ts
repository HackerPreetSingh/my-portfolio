import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal
} from '@angular/core';
import { ContentService } from '../../core/content.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { ImpactItem, formatImpact, parseImpact } from './impact-parse';

/** "By the numbers": animated counters from profile.impact (edit them in the admin → Profile). */
@Component({
  selector: 'app-impact',
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="impact" aria-labelledby="impact-title">
      <div class="container">
        <h2 id="impact-title" class="visually-hidden">Impact by the numbers</h2>
        <ul class="band" appReveal>
          @for (item of items(); track item.raw + item.label; let i = $index) {
            <li class="stat">
              <strong class="value" [attr.aria-label]="item.raw">{{ display().length ? display()[i] : item.raw }}</strong>
              <span class="label">{{ item.label }}</span>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: [`
    .impact { padding-block: clamp(1rem, 3vw, 2rem) clamp(3rem, 6vw, 4.5rem); }
    .band {
      list-style: none; display: grid; gap: 1px; overflow: hidden;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr));
      border-radius: var(--radius-lg);
      background: linear-gradient(120deg, color-mix(in srgb, var(--accent) 45%, var(--border)), color-mix(in srgb, var(--accent-2) 45%, var(--border)));
      padding: 1px; box-shadow: var(--shadow);
    }
    .stat { display: grid; gap: .35rem; align-content: start; padding: 1.4rem 1.25rem; background: var(--surface); }
    .value {
      font-size: clamp(1.9rem, 1.4rem + 1.6vw, 2.6rem); font-weight: 800; letter-spacing: -.04em; line-height: 1;
      font-variant-numeric: tabular-nums;
      background: linear-gradient(120deg, var(--accent), var(--accent-2)); -webkit-background-clip: text; background-clip: text; color: transparent;
    }
    .label { font-size: .86rem; color: var(--text-muted); line-height: 1.45; }
  `],
})
export class ImpactComponent {
  private readonly profile = inject(ContentService).profile;
  protected readonly items = computed(() =>
    (this.profile().impact ?? []).map(parseImpact).filter((i): i is ImpactItem => !!i));
  /** Numbers while counting; empty = show the final value (server render, reduced motion). */
  protected readonly display = signal<string[]>([]);

  private readonly host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
      this.display.set(this.items().map(i => formatImpact(i, 0)));
      const io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) { io.disconnect(); this.countUp(); }
      }, { threshold: 0.35 });
      io.observe(this.host);
      this.destroyRef.onDestroy(() => io.disconnect());
    });
  }

  private countUp(): void {
    const items = this.items();
    const start = performance.now(), duration = 1400;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      this.display.set(items.map(i => formatImpact(i, i.target * ease(t))));
      if (t < 1) requestAnimationFrame(frame);
      else this.display.set([]);
    };
    requestAnimationFrame(frame);
  }
}
