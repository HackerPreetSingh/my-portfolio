import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContentService } from '../core/content.service';
import { CommandService } from '../core/command.service';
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
        <button type="button" class="hint mono" (click)="command.open('terminal')" data-track="terminal_open" data-track-label="footer">
          Try the terminal: press <kbd>\`</kbd> or <kbd>{{ command.isMac ? '⌘' : 'Ctrl' }} K</kbd>
        </button>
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
          <button type="button" class="icon-btn" (click)="toTop()" aria-label="Back to top" title="Back to top">
            <app-icon name="arrow-up" [size]="18" />
          </button>
        </li>
      </ul>
    </div>
  `,
  styles: [`
    :host { display: block; border-top: 1px solid var(--border); padding-block: 2rem; }
    .footer { display: flex; flex-wrap: wrap; gap: 1rem 2rem; align-items: center; justify-content: space-between; }
    .copy { font-size: .9rem; display: flex; flex-wrap: wrap; align-items: center; gap: .25rem .6rem; }
    .hint { border: 0; background: none; padding: 0; cursor: pointer; font-size: .75rem; color: var(--text-faint); }
    .hint:hover { color: var(--accent); }
    .hint kbd { font-size: .7rem; padding: .05rem .3rem; border-radius: 5px; border: 1px solid var(--border-strong); background: var(--surface-2); }
    .socials { display: flex; gap: .5rem; list-style: none; }
  `],
})
export class FooterComponent {
  protected readonly profile = inject(ContentService).profile;
  protected readonly command = inject(CommandService);

  protected toTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  protected readonly year = new Date().getFullYear();
}
