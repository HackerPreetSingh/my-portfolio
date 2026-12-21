import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { assetUrl } from '../../core/content-merge';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-education',
  imports: [IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="education" class="section" aria-labelledby="education-title">
      <div class="container">
        <header class="section-head" appReveal>
          <span class="eyebrow">Learning</span>
          <h2 id="education-title" class="section-title">Education</h2>
        </header>

        <ul class="grid-auto list" style="--min: 280px">
          @for (e of education(); track e.id; let i = $index) {
            <li class="card card-hover edu" [appReveal]="(i % 3) * 90">
              <div class="media">
                <img [src]="asset(e.imageUrl)" [alt]="e.institution" width="480" height="270" loading="lazy" decoding="async" />
              </div>
              <div class="body">
                <p class="kicker mono">
                  <app-icon name="graduation" [size]="16" />
                  {{ e.title }}
                </p>
                <h3 class="name">{{ e.course || e.title }}</h3>
                <p class="inst">
                  @if (e.website) {
                    <a [href]="e.website" target="_blank" rel="noopener">{{ e.institution }} <app-icon name="external" [size]="14" /></a>
                  } @else { {{ e.institution }} }
                </p>
                <div class="meta">
                  @if (e.year) { <span class="muted"><app-icon name="calendar" [size]="15" /> {{ e.year }}</span> }
                  @if (e.score) { <span class="score">{{ e.scoreLabel || 'Score' }}: <strong>{{ e.score }}</strong></span> }
                </div>
                @if (e.details) { <p class="details muted">{{ e.details }}</p> }
              </div>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: [`
    .list { list-style: none; }
    .edu { display: flex; flex-direction: column; overflow: hidden; }
    .media { aspect-ratio: 16 / 8; overflow: hidden; background: var(--surface-2); border-bottom: 1px solid var(--border); }
    .media img { width: 100%; height: 100%; object-fit: cover; transition: transform .7s var(--ease); }
    .edu:hover .media img { transform: scale(1.05); }
    .body { display: grid; gap: .5rem; padding: 1.3rem; }
    .kicker { display: inline-flex; align-items: center; gap: .4rem; font-size: .78rem; color: var(--accent); text-transform: uppercase; letter-spacing: .06em; }
    .name { font-size: var(--fs-h3); }
    .inst a { display: inline-flex; align-items: center; gap: .3rem; font-weight: 600; }
    .meta { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1rem; font-size: .9rem; }
    .meta span { display: inline-flex; align-items: center; gap: .35rem; }
    .score { padding: .2rem .6rem; border-radius: 999px; background: var(--accent-soft); color: var(--text); }
    .score strong { color: var(--accent); }
    .details { font-size: .9rem; }
  `],
})
export class EducationComponent {
  protected readonly education = inject(ContentService).education;
  protected readonly asset = assetUrl;
}
