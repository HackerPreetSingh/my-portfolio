import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { Skill } from '../../core/models';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { TechIconComponent } from '../../shared/tech/tech-icon.component';

const CATEGORY_ICONS: [RegExp, string][] = [
  [/genai|\bai\b|llm/i, 'sparkles'],
  [/language|framework/i, 'code'],
  [/messag|integration/i, 'send'],
  [/cloud|devops/i, 'cloud'],
  [/security/i, 'shield'],
  [/data|cach/i, 'database'],
  [/observ|monitor|test/i, 'activity'],
  [/architect/i, 'layers'],
  [/leader|team/i, 'users'],
  [/tool/i, 'wrench'],
];

@Component({
  selector: 'app-skills',
  imports: [IconComponent, RevealDirective, TechIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" class="section section-alt" aria-labelledby="skills-title">
      <div class="container">
        <header class="section-head" appReveal>
          <span class="eyebrow">Toolbox</span>
          <h2 id="skills-title" class="section-title">Skills &amp; technologies</h2>
          <p class="section-lead">What I use day to day to design, build, ship and run software.</p>
        </header>

        <ul class="grid-auto groups" style="--min: 280px">
          @for (g of groups(); track g.name; let i = $index) {
            <li class="card card-hover group" [appReveal]="(i % 3) * 80">
              <h3 class="group-title">
                <span class="group-icon"><app-icon [name]="g.icon" [size]="20" /></span>
                {{ g.name }}
                <span class="count mono">{{ g.skills.length }}</span>
              </h3>
              <ul class="chips">
                @for (s of g.skills; track s.id) { <li class="chip chip-tech"><app-tech-icon [name]="s.name" [size]="15" />{{ s.name }}</li> }
              </ul>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: [`
    .groups { list-style: none; }
    .group { padding: 1.4rem; display: grid; gap: 1rem; align-content: start; }
    .group-title { display: flex; align-items: center; gap: .7rem; font-size: 1.05rem; }
    .group-icon {
      display: grid; place-items: center; width: 38px; height: 38px; border-radius: 11px;
      color: var(--accent); background: var(--accent-soft);
    }
    .count { margin-left: auto; font-size: .75rem; color: var(--text-faint); font-weight: 500; }
  `],
})
export class SkillsComponent {
  private readonly skills = inject(ContentService).skills;

  /** Groups by category, keeping the order in which categories first appear (displayOrder). */
  protected readonly groups = computed(() => {
    const map = new Map<string, Skill[]>();
    for (const s of this.skills()) {
      const key = s.category?.trim() || 'Skills';
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return [...map].map(([name, skills]) => ({
      name,
      skills,
      icon: CATEGORY_ICONS.find(([re]) => re.test(name))?.[1] ?? 'sparkles',
    }));
  });
}
