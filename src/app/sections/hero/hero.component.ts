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
  /** False while the hero is scrolled out of view: animations and the typewriter pause. */
  protected readonly onScreen = signal(true);

  constructor() {
    const destroyRef = inject(DestroyRef);
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterNextRender(() => {
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(([e]) => this.onScreen.set(e.isIntersecting));
        io.observe(host.querySelector('section') ?? host);
        destroyRef.onDestroy(() => io.disconnect());
      }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.animating.set(true);
      let role = 0, chars = 0, deleting = false, timer = 0;

      const tick = () => {
        if (!this.onScreen()) { timer = window.setTimeout(tick, 400); return; }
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
}
