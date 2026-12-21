import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { monthsBetween } from '../../core/dates';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

@Component({
  selector: 'app-about',
  imports: [IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" class="section" aria-labelledby="about-title">
      <div class="container layout">
        <div class="text" appReveal>
          <header class="section-head">
            <span class="eyebrow">About me</span>
            <h2 id="about-title" class="section-title">{{ profile().aboutTextQuestion || 'Who am I?' }}</h2>
          </header>
          <p class="bio">{{ profile().aboutTextAnswer }}</p>
          @if (current(); as job) {
            <p class="now muted">
              <app-icon name="briefcase" [size]="18" />
              <span>Currently <strong>{{ job.role }}</strong> at <strong>{{ job.company }}</strong></span>
            </p>
          }
          @if (profile().location) {
            <p class="now muted"><app-icon name="map-pin" [size]="18" /> {{ profile().location }}</p>
          }
        </div>

        <ul class="stats">
          @for (s of stats(); track s.label; let i = $index) {
            <li class="card card-hover stat" [appReveal]="i * 90">
              <app-icon [name]="s.icon" [size]="22" />
              <strong class="value">{{ s.value }}</strong>
              <span class="label">{{ s.label }}</span>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: [`
    .layout { display: grid; grid-template-columns: 1.2fr 1fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center; }
    .section-head { margin-bottom: 1.5rem; }
    .bio { font-size: var(--fs-lead); color: var(--text-muted); max-width: 40rem; }
    .now { display: flex; align-items: center; gap: .55rem; margin-top: 1.1rem; }
    .now strong { color: var(--text); font-weight: 600; }
    .stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; list-style: none; }
    .stat { display: grid; gap: .3rem; padding: 1.4rem; color: var(--accent); }
    .value {
      font-size: clamp(2rem, 1.5rem + 2vw, 2.75rem); font-weight: 800; line-height: 1.1; letter-spacing: -.03em;
      color: var(--text);
    }
    .label { color: var(--text-muted); font-size: .9rem; }
    @media (max-width: 860px) { .layout { grid-template-columns: 1fr; } }
  `],
})
export class AboutComponent {
  private readonly content = inject(ContentService);
  protected readonly profile = this.content.profile;

  protected readonly current = computed(() => this.content.experience().find(e => !e.endDate));

  protected readonly stats = computed(() => {
    const jobs = this.content.experience();
    const fullTime = jobs.filter(j => !/intern|trainee/i.test(`${j.employmentType} ${j.role}`));
    const firstStart = (fullTime.length ? fullTime : jobs).map(j => j.startDate).sort()[0];
    const years = firstStart ? Math.floor(monthsBetween(firstStart) / 12) : 0;
    const recognitions = this.content.awards().length + this.content.certifications().length;

    return [
      { icon: 'briefcase', value: years ? `${years}+` : '—', label: 'Years of experience' },
      { icon: 'layers', value: `${jobs.length}`, label: 'Companies' },
      { icon: 'code', value: `${this.content.projects().length}`, label: 'Projects' },
      { icon: 'award', value: `${recognitions}`, label: 'Awards & certifications' },
    ];
  });
}
