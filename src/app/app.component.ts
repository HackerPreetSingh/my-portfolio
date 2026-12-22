import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ContentService } from './core/content.service';
import { AnalyticsService } from './core/analytics.service';
import { SECTIONS } from './sections';
import { HeaderComponent } from './layout/header.component';
import { FooterComponent } from './layout/footer.component';
import { HeroComponent } from './sections/hero/hero.component';
import { AboutComponent } from './sections/about/about.component';
import { ExperienceComponent } from './sections/experience/experience.component';
import { ProjectsComponent } from './sections/projects/projects.component';
import { SkillsComponent } from './sections/skills/skills.component';
import { EducationComponent } from './sections/education/education.component';
import { AchievementsComponent } from './sections/achievements/achievements.component';
import { ContactComponent } from './sections/contact/contact.component';
import { TestimonialsComponent } from './sections/testimonials/testimonials.component';

@Component({
  selector: 'app-root',
  imports: [
    HeaderComponent, FooterComponent, HeroComponent, AboutComponent, ExperienceComponent,
    ProjectsComponent, SkillsComponent, EducationComponent, AchievementsComponent, TestimonialsComponent, ContactComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-header [sections]="sections()" />
    <main id="main">
      <app-hero />
      <app-about />
      @if (has('experience')) { <app-experience /> }
      @if (has('projects')) { <app-projects /> }
      @if (has('skills')) { <app-skills /> }
      @if (has('education')) { <app-education /> }
      @if (has('achievements')) { <app-achievements /> }
      @if (has('testimonials')) { <app-testimonials /> }
      <app-contact />
    </main>
    <app-footer />
  `,
})
export class AppComponent {
  private readonly content = inject(ContentService);

  constructor() {
    inject(AnalyticsService).init();
  }

  /** Sections with no data are hidden, along with their nav link. */
  private readonly counts = computed<Record<string, number>>(() => ({
    about: 1,
    contact: 1,
    experience: this.content.experience().length,
    projects: this.content.projects().length,
    skills: this.content.skills().length,
    education: this.content.education().length,
    achievements: this.content.awards().length + this.content.certifications().length,
    testimonials: this.content.testimonials().length,
  }));

  protected readonly sections = computed(() => SECTIONS.filter(s => this.has(s.id)));

  protected has(id: string): boolean {
    return (this.counts()[id] ?? 0) > 0;
  }
}
