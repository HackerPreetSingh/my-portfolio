import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ContentService } from '../core/content.service';
import { SeoService } from '../core/seo.service';
import { HeroComponent } from '../sections/hero/hero.component';
import { AboutComponent } from '../sections/about/about.component';
import { ImpactComponent } from '../sections/impact/impact.component';
import { ExperienceComponent } from '../sections/experience/experience.component';
import { ProjectsComponent } from '../sections/projects/projects.component';
import { SkillsComponent } from '../sections/skills/skills.component';
import { EducationComponent } from '../sections/education/education.component';
import { AchievementsComponent } from '../sections/achievements/achievements.component';
import { TestimonialsComponent } from '../sections/testimonials/testimonials.component';
import { ContactComponent } from '../sections/contact/contact.component';

/** The one-page portfolio ("/"). */
@Component({
  selector: 'app-home',
  imports: [
    HeroComponent, AboutComponent, ImpactComponent, ExperienceComponent, ProjectsComponent, SkillsComponent,
    EducationComponent, AchievementsComponent, TestimonialsComponent, ContactComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-hero />
    <app-about />
    @if (hasImpact()) { <app-impact /> }
    @if (has('experience')) { <app-experience /> }
    @if (has('projects')) { <app-projects /> }
    @if (has('skills')) { <app-skills /> }
    @if (has('education')) { <app-education /> }
    @if (has('achievements')) { <app-achievements /> }
    @if (has('testimonials')) { <app-testimonials /> }
    <app-contact />
  `,
})
export class HomeComponent {
  private readonly content = inject(ContentService);
  private readonly ids = computed(() => new Set(this.content.visibleSections().map(s => s.id)));
  protected readonly hasImpact = computed(() => (this.content.profile().impact?.length ?? 0) > 0);

  constructor() {
    inject(SeoService).setPage({ path: '/' });
  }

  protected has(id: string): boolean {
    return this.ids().has(id);
  }
}
