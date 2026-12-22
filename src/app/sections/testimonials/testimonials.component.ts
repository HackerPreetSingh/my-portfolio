import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { assetUrl } from '../../core/content-merge';
import { Testimonial } from '../../core/models';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-testimonials',
  imports: [IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="testimonials" class="section" aria-labelledby="testimonials-title">
      <div class="container">
        <header class="section-head" appReveal>
          <span class="eyebrow">Kind words</span>
          <h2 id="testimonials-title" class="section-title">What people say</h2>
        </header>

        <ul class="grid-auto list" style="--min: 320px">
          @for (t of testimonials(); track t.id; let i = $index) {
            <li class="card card-hover quote-card" [appReveal]="(i % 3) * 90">
              <span class="mark" aria-hidden="true">“</span>
              <blockquote class="quote" [class.open]="expanded().has(t.id)" [id]="'q-' + t.id">{{ t.quote }}</blockquote>
              @if (t.quote.length > 260) {
                <button type="button" class="link-btn more" (click)="toggle(t.id)"
                        [attr.aria-expanded]="expanded().has(t.id)" [attr.aria-controls]="'q-' + t.id">
                  {{ expanded().has(t.id) ? 'Read less' : 'Read more' }}
                </button>
              }
              <footer class="who">
                @if (t.avatarUrl) {
                  <img class="avatar" [src]="asset(t.avatarUrl)" [alt]="t.name" width="48" height="48" loading="lazy" decoding="async" />
                } @else {
                  <span class="avatar initials" aria-hidden="true">{{ initials(t.name) }}</span>
                }
                <div class="meta">
                  <strong class="name">{{ t.name }}</strong>
                  @if (t.role || t.company) {
                    <span class="role muted">{{ roleLine(t) }}</span>
                  }
                  @if (t.relationship) { <span class="rel mono">{{ t.relationship }}</span> }
                </div>
                @if (t.linkedinUrl) {
                  <a class="icon-btn li" [href]="t.linkedinUrl" target="_blank" rel="noopener"
                     [attr.aria-label]="t.name + ' on LinkedIn'" title="LinkedIn">
                    <app-icon name="linkedin" [size]="17" />
                  </a>
                }
              </footer>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: [`
    .list { list-style: none; }
    .quote-card { position: relative; display: flex; flex-direction: column; gap: 1.25rem; padding: 1.75rem 1.5rem 1.4rem; overflow: hidden; }
    .mark {
      position: absolute; top: -.6rem; right: 1rem;
      font: 800 7rem/1 Georgia, serif; color: var(--accent); opacity: .14; pointer-events: none;
    }
    .quote {
      margin: 0; padding-right: 2.5rem; color: var(--text); font-size: 1rem; line-height: 1.7; white-space: pre-line;
      display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6; line-clamp: 6; overflow: hidden;
    }
    .quote.open { -webkit-line-clamp: unset; line-clamp: unset; }
    .more { align-self: flex-start; margin-top: -.5rem; }
    .who { margin-top: auto; }
    .who { display: flex; align-items: center; gap: .85rem; padding-top: 1rem; border-top: 1px solid var(--border); }
    .avatar { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
    .initials {
      display: grid; place-items: center; font-weight: 700; color: #fff;
      background: linear-gradient(135deg, #14b8a6, #6366f1);
    }
    .meta { display: grid; gap: .05rem; min-width: 0; flex: 1; }
    .name { font-size: .98rem; }
    .role { font-size: .85rem; }
    .rel { font-size: .72rem; color: var(--accent); }
    .li { width: 36px; height: 36px; flex-shrink: 0; }
  `],
})
export class TestimonialsComponent {
  protected readonly testimonials = inject(ContentService).testimonials;
  protected readonly asset = assetUrl;

  protected readonly expanded = signal<ReadonlySet<string>>(new Set());

  protected toggle(id: string): void {
    this.expanded.update(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }

  protected roleLine(t: Testimonial): string {
    return [t.role, t.company].filter(Boolean).join(' · ');
  }

  protected initials(name: string): string {
    return name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }
}
