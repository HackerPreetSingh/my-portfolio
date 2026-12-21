import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-achievements',
  imports: [IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="achievements" class="section section-alt" aria-labelledby="achievements-title">
      <div class="container">
        <header class="section-head" appReveal>
          <span class="eyebrow">Recognition</span>
          <h2 id="achievements-title" class="section-title">Awards &amp; certifications</h2>
        </header>

        @for (group of groups(); track group.title) {
          @if (group.items.length) {
            <h3 class="group-title" appReveal>
              <app-icon [name]="group.icon" [size]="20" /> {{ group.title }}
            </h3>
            <ul class="grid-auto list" style="--min: 300px">
              @for (a of group.items; track a.id; let i = $index) {
                <li class="card card-hover item" [appReveal]="(i % 3) * 80">
                  <div class="badge-icon" [class.trophy]="group.icon === 'trophy'">
                    <app-icon [name]="group.icon" [size]="22" />
                  </div>
                  <div class="body">
                    <h4 class="title">{{ a.title }}</h4>
                    <p class="meta mono">{{ a.issuer }} · {{ a.year }}</p>
                    @if (a.description) { <p class="desc muted">{{ a.description }}</p> }
                    @if (a.credentialUrl) {
                      <a class="link-btn" [href]="a.credentialUrl" target="_blank" rel="noopener">
                        View credential <app-icon name="external" [size]="15" />
                      </a>
                    }
                  </div>
                </li>
              }
            </ul>
          }
        }
      </div>
    </section>
  `,
  styles: [`
    .group-title { display: flex; align-items: center; gap: .6rem; font-size: 1.15rem; margin: 0 0 1.1rem; color: var(--text); }
    .group-title app-icon { color: var(--accent); }
    .list { list-style: none; }
    .list + .group-title { margin-top: 2.75rem; }
    .item { display: flex; gap: 1rem; padding: 1.35rem; align-items: flex-start; }
    .badge-icon {
      flex-shrink: 0; display: grid; place-items: center; width: 46px; height: 46px; border-radius: 13px;
      color: var(--accent-2); background: color-mix(in srgb, var(--accent-2) 14%, transparent);
    }
    .badge-icon.trophy { color: #f59e0b; background: rgba(245, 158, 11, .14); }
    .body { display: grid; gap: .4rem; min-width: 0; }
    .title { font-size: 1.02rem; line-height: 1.35; }
    .meta { font-size: .78rem; color: var(--accent); }
    .desc { font-size: .92rem; }
  `],
})
export class AchievementsComponent {
  private readonly content = inject(ContentService);
  protected readonly groups = computed(() => [
    { title: 'Awards', icon: 'trophy', items: this.content.awards() },
    { title: 'Certifications', icon: 'award', items: this.content.certifications() },
  ]);
}
