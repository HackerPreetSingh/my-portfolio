import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ContentService } from '../../core/content.service';
import { assetUrl } from '../../core/content-merge';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

/** Cards shown before "Show all projects". */
const INITIAL = 6;

@Component({
  selector: 'app-projects',
  imports: [IconComponent, RevealDirective],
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

  protected toggleDescription(id: string): void {
    this.expanded.update(cur => cur === id ? null : id);
  }
}
