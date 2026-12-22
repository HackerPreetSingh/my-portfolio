import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { assetUrl } from '../../core/content-merge';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-hero',
  imports: [IconComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  protected readonly profile = inject(ContentService).profile;
  protected readonly photo = computed(() => assetUrl(this.profile().profileImageUrl));
  protected readonly resume = computed(() => assetUrl(this.profile().resumeLink));
  protected readonly firstName = computed(() => this.profile().name.split(' ')[0]);

  private readonly roles = computed(() => this.profile().roles?.length ? this.profile().roles : [this.profile().headline]);
  /** Typewriter text; on the server / with reduced motion it is simply the first role. */
  protected readonly typed = signal('');
  protected readonly staticRole = computed(() => this.roles()[0]);
  protected readonly animating = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.followMouse(host, destroyRef);
      this.animating.set(true);
      let role = 0, chars = 0, deleting = false, timer = 0;

      const tick = () => {
        const roles = this.roles();
        const word = roles[role % roles.length];
        chars += deleting ? -1 : 1;
        this.typed.set(word.slice(0, chars));

        let delay = deleting ? 38 : 75;
        if (!deleting && chars === word.length) { deleting = true; delay = 1800; }
        else if (deleting && chars === 0) { deleting = false; role++; delay = 350; }
        timer = window.setTimeout(tick, delay);
      };
      timer = window.setTimeout(tick, 600);
      destroyRef.onDestroy(() => clearTimeout(timer));
    });
  }

  /** Parallax: the photo, code chips and aurora drift gently toward the mouse (--px / --py from -1 to 1). */
  private followMouse(host: HTMLElement, destroyRef: DestroyRef): void {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const hero = host.querySelector<HTMLElement>('.hero');
    if (!hero) return;
    let frame = 0, x = 0, y = 0;
    const paint = () => {
      frame = 0;
      hero.style.setProperty('--px', x.toFixed(3));
      hero.style.setProperty('--py', y.toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      frame ||= requestAnimationFrame(paint);
    };
    const onLeave = () => { x = 0; y = 0; frame ||= requestAnimationFrame(paint); };
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);
    destroyRef.onDestroy(() => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
    });
  }
}
