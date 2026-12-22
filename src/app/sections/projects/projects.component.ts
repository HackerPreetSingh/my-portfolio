import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { assetUrl } from '../../core/content-merge';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { ProjectCoverComponent } from '../../shared/project-cover/project-cover.component';
import { TechIconComponent } from '../../shared/tech/tech-icon.component';

/** Cards shown before "Show all projects". */
const INITIAL = 6;

@Component({
  selector: 'app-projects',
  imports: [IconComponent, RevealDirective, RouterLink, ProjectCoverComponent, TechIconComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsComponent {
  private readonly all = inject(ContentService).projects;
  protected readonly showAll = signal(false);
  protected readonly expanded = signal<string | null>(null);
  protected readonly asset = assetUrl;

  protected readonly total = computed(() => this.all().length);
  protected readonly visible = computed(() => this.showAll() ? this.all() : this.all().slice(0, INITIAL));
  protected readonly hidden = computed(() => this.total() - this.visible().length);

  /** Deterministic accent hue per project for generated covers. */
  protected hue(id: string): number {
    const palette = [172, 232, 262, 196, 152, 288, 24];
    let h = 0;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  }

  protected initials(title: string): string {
    return title.replace(/([a-z])([A-Z])/g, '$1 $2').split(/[\s:–-]+/)
      .filter(w => /^[A-Za-z0-9]/.test(w)).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }

  protected toggleDescription(id: string): void {
    this.expanded.update(cur => cur === id ? null : id);
  }
}
