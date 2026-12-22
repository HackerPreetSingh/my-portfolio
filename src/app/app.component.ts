import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ContentService } from './core/content.service';
import { AnalyticsService } from './core/analytics.service';
import { CommandService } from './core/command.service';
import { startPointerFx } from './core/pointer-fx';
import { HeaderComponent } from './layout/header.component';
import { FooterComponent } from './layout/footer.component';
import { CommandCenterComponent } from './command/command-center.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, CommandCenterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-header [sections]="content.visibleSections()" />
    <main id="main">
      <router-outlet />
    </main>
    <app-footer />
    @defer (when command.loaded()) {
      <app-command-center />
    }
  `,
})
export class AppComponent {
  protected readonly content = inject(ContentService);
  protected readonly command = inject(CommandService);

  constructor() {
    inject(AnalyticsService).init();
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(startPointerFx()));
  }
}
