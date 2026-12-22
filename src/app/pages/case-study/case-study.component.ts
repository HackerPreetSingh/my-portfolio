import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { ContentService } from '../../core/content.service';
import { SeoService } from '../../core/seo.service';
import { assetUrl } from '../../core/content-merge';
import { formatDuration, formatMonth, monthsBetween } from '../../core/dates';
import { Architecture } from '../../core/models';
import { IconComponent } from '../../shared/icon.component';
import { ArchitectureDiagramComponent } from '../../shared/diagram/architecture-diagram.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { TechIconComponent } from '../../shared/tech/tech-icon.component';

interface CaseView {
  kind: 'work' | 'project';
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: string[];
  logo?: string;
  challenge?: string;
  context?: string;
  bullets: string[];
  bulletsTitle: string;
  results: string[];
  techStack: string[];
  architecture?: Architecture;
  links: { label: string; url: string; icon: string; primary?: boolean }[];
}

/** Case-study page for a job (/work/:id) or a project (/projects/:id). Prerendered for every item. */
@Component({
  selector: 'app-case-study',
  imports: [RouterLink, IconComponent, ArchitectureDiagramComponent, RevealDirective, TechIconComponent],
  templateUrl: './case-study.component.html',
  styleUrl: './case-study.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaseStudyComponent {
  /** Route param (withComponentInputBinding). */
  readonly id = input<string>('');
  /** Route data. */
  readonly kind = input<'work' | 'project'>('project');

  private readonly content = inject(ContentService);
  private readonly seo = inject(SeoService);
  private readonly meta = inject(Meta);

  /** All case studies in page order (jobs first, then projects), for prev / next. */
  private readonly all = computed(() => [
    ...this.content.experience().map(e => ({ kind: 'work' as const, id: e.id, title: `${e.role} @ ${e.company}` })),
    ...this.content.projects().map(p => ({ kind: 'project' as const, id: p.id, title: p.title })),
  ]);

  protected readonly view = computed<CaseView | null>(() => {
    const id = this.id();
    if (this.kind() === 'work') {
      const e = this.content.experience().find(x => x.id === id);
      if (!e) return null;
      return {
        kind: 'work', id, eyebrow: e.endDate ? 'Experience' : 'Current role', title: e.role, subtitle: e.company,
        meta: [`${formatMonth(e.startDate)} — ${formatMonth(e.endDate)}`, formatDuration(monthsBetween(e.startDate, e.endDate)), e.employmentType, e.location ?? ''].filter(Boolean),
        logo: assetUrl(e.logoUrl), challenge: e.challenge, context: e.project,
        bullets: e.highlights, bulletsTitle: 'What I did', results: e.results ?? [], techStack: e.techStack,
        architecture: e.architecture,
        links: e.companyUrl ? [{ label: e.company, url: e.companyUrl, icon: 'external' }] : [],
      };
    }
    const p = this.content.projects().find(x => x.id === id);
    if (!p) return null;
    return {
      kind: 'project', id, eyebrow: p.featured ? 'Featured project' : 'Project', title: p.title, subtitle: p.summary,
      meta: p.techStack.slice(0, 4), challenge: p.challenge, context: undefined,
      bullets: p.description ? [p.description] : [], bulletsTitle: 'How it works', results: p.results ?? [], techStack: p.techStack,
      architecture: p.architecture,
      links: [
        ...(p.liveUrl ? [{ label: 'Live demo', url: p.liveUrl, icon: 'external', primary: true }] : []),
        ...(p.repoUrl ? [{ label: 'Source code', url: p.repoUrl, icon: 'github', primary: !p.liveUrl }] : []),
      ],
    };
  });

  protected readonly nav = computed(() => {
    const list = this.all();
    const i = list.findIndex(x => x.kind === this.kind() && x.id === this.id());
    if (i < 0) return { prev: null, next: null };
    const link = (x: (typeof list)[number] | undefined) => x ? { title: x.title, url: `/${x.kind === 'work' ? 'work' : 'projects'}/${x.id}` } : null;
    return { prev: link(list[i - 1]), next: link(list[i + 1]) };
  });

  protected readonly backLink = computed(() => this.kind() === 'work' ? 'experience' : 'projects');

  constructor() {
    effect(() => {
      const v = this.view();
      const path = `/${this.kind() === 'work' ? 'work' : 'projects'}/${this.id()}`;
      if (!v) {
        this.seo.setPage({ path, title: 'Not found | Hempreet Singh' });
        this.meta.updateTag({ name: 'robots', content: 'noindex' });
        return;
      }
      this.meta.updateTag({ name: 'robots', content: 'index, follow, max-image-preview:large' });
      const title = v.kind === 'work' ? `${v.title} at ${v.subtitle}: architecture & case study` : `${v.title}: architecture & case study`;
      this.seo.setPage({
        path,
        title: `${title} | Hempreet Singh`,
        description: (v.challenge ?? v.subtitle).slice(0, 155),
      });
    });
  }
}
