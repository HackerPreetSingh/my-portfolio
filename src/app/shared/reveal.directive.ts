import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

let observer: IntersectionObserver | null = null;

function sharedObserver(): IntersectionObserver {
  return observer ??= new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer!.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
}

/**
 * Fades/slides an element in the first time it scrolls into view.
 * Only active when index.html added `js-reveal` (JS on, motion allowed); otherwise content is simply visible.
 */
@Directive({
  selector: '[appReveal]',
  host: { class: 'reveal', '[style.--reveal-delay.ms]': 'revealDelay()' },
})
export class RevealDirective {
  readonly revealDelay = input(0, { alias: 'appReveal', transform: (v: number | string) => Number(v) || 0 });

  constructor() {
    const el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) return el.classList.add('is-visible');
      sharedObserver().observe(el);
    });
    inject(DestroyRef).onDestroy(() => observer?.unobserve(el));
  }
}
