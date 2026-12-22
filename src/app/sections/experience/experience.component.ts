import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild
} from '@angular/core';
import { ContentService } from '../../core/content.service';
import { assetUrl } from '../../core/content-merge';
import { formatDuration, formatMonth, monthsBetween } from '../../core/dates';
import { Experience } from '../../core/models';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { TechIconComponent } from '../../shared/tech/tech-icon.component';

/** Highlights shown before "Show more". */
const PREVIEW = 3;

@Component({
  selector: 'app-experience',
  imports: [IconComponent, RevealDirective, RouterLink, TechIconComponent],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceComponent {
  protected readonly jobs = inject(ContentService).experience;
  protected readonly expanded = signal<ReadonlySet<string>>(new Set());
  protected readonly preview = PREVIEW;
  protected readonly asset = assetUrl;
  private readonly wrap = viewChild<ElementRef<HTMLElement>>('wrap');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.wrap()?.nativeElement;
      if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
        destroyRef.onDestroy(this.trackProgress(el));
      }
    });
  }

  /**
   * Fills the timeline line as the reader scrolls (the fill reaches a point 55% down the screen)
   * and lights up each company logo once the line has reached it. Works only while the timeline is on screen.
   */
  private trackProgress(el: HTMLElement): () => void {
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const line = r.height - 16;
      const reach = innerHeight * 0.55 - r.top - 8;
      const p = Math.max(0, Math.min(1, reach / line));
      el.style.setProperty('--p', p.toFixed(4));
      el.style.setProperty('--tip', p > 0 && p < 1 ? '1' : '0');
      for (const item of Array.from(el.querySelectorAll<HTMLElement>('.item'))) {
        const marker = item.querySelector<HTMLElement>('.marker');
        const centre = item.offsetTop + (marker?.offsetHeight ?? 56) / 2;   // relative to the line's top + 8px
        item.classList.toggle('lit', centre - 8 <= reach);
      }
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll(); }
      else { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); onScroll(); }
    });
    io.observe(el);
    update();
    return () => {
      io.disconnect();
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }

  protected period(job: Experience): string {
    return `${formatMonth(job.startDate)} — ${formatMonth(job.endDate)}`;
  }

  protected duration(job: Experience): string {
    return formatDuration(monthsBetween(job.startDate, job.endDate));
  }

  protected isOpen(id: string): boolean {
    return this.expanded().has(id);
  }

  protected toggle(id: string): void {
    this.expanded.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }
}
