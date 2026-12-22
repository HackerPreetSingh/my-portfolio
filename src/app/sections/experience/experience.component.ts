import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { assetUrl } from '../../core/content-merge';
import { formatDuration, formatMonth, monthsBetween } from '../../core/dates';
import { Experience } from '../../core/models';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

/** Highlights shown before "Show more". */
const PREVIEW = 3;

@Component({
  selector: 'app-experience',
  imports: [IconComponent, RevealDirective, RouterLink],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceComponent {
  protected readonly jobs = inject(ContentService).experience;
  protected readonly expanded = signal<ReadonlySet<string>>(new Set());
  protected readonly preview = PREVIEW;
  protected readonly asset = assetUrl;

  protected period(job: Experience): string {
    return `${formatMonth(job.startDate)} — ${formatMonth(job.endDate)}`;
  }

  protected duration(job: Experience): string {
    return formatDuration(monthsBetween(job.startDate, job.endDate));
  }

  protected isOpen(id: string): boolean {
    return this.expanded().has(id);
  }

  protected toggle(id: string): void {
    this.expanded.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }
}
