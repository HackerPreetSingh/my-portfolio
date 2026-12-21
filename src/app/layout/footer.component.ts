import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentService } from '../core/content.service';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-footer',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container footer">
      <p class="copy">
        © {{ year }} {{ profile().name }}.
        <span class="muted">Built with Angular &amp; Firebase.</span>
      </p>
      <ul class="socials">
        @for (s of profile().socials; track s.url) {
          <li>
            <a class="icon-btn" [href]="s.url" target="_blank" rel="noopener me" [attr.aria-label]="s.label" [title]="s.label">
              <app-icon [name]="s.platform" [size]="18" />
            </a>
          </li>
        }
        <li>
          <a class="icon-btn" href="#home" aria-label="Back to top" title="Back to top">
            <app-icon name="arrow-up" [size]="18" />
          </a>
        </li>
      </ul>
    </div>
  `,
  styles: [`
    :host { display: block; border-top: 1px solid var(--border); padding-block: 2rem; }
    .footer { display: flex; flex-wrap: wrap; gap: 1rem 2rem; align-items: center; justify-content: space-between; }
    .copy { font-size: .9rem; }
    .socials { display: flex; gap: .5rem; list-style: none; }
  `],
})
export class FooterComponent {
  protected readonly profile = inject(ContentService).profile;
  protected readonly year = new Date().getFullYear();
}
