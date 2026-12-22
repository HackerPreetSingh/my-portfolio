import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../../core/contact.service';
import { AnalyticsService } from '../../core/analytics.service';
import { ContentService } from '../../core/content.service';
import { IconComponent } from '../../shared/icon.component';
import { RevealDirective } from '../../shared/reveal.directive';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/** Same limits as firestore.rules → isValidMessage(). */
export const MESSAGE_MAX = 2000;

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, IconComponent, RevealDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  private readonly contact = inject(ContactService);
  private readonly analytics = inject(AnalyticsService);
  protected readonly profile = inject(ContentService).profile;
  protected readonly links = computed(() =>
    this.profile().socials.filter(s => s.platform === 'linkedin' || s.platform === 'github'));
  protected readonly max = MESSAGE_MAX;

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.maxLength(254), Validators.pattern(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(MESSAGE_MAX)]],
    website: [''], // honeypot: hidden from people, bots fill it in
  });

  protected readonly status = signal<Status>('idle');
  protected readonly submitted = signal(false);

  protected showError(field: 'name' | 'email' | 'message'): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.touched || this.submitted());
  }

  protected async submit(): Promise<void> {
    this.submitted.set(true);
    if (this.form.invalid || this.status() === 'sending') {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email, message, website } = this.form.getRawValue();
    if (website) { this.done(); return; } // silently drop bots

    this.status.set('sending');
    try {
      await this.contact.send({ name, email, message });
      this.analytics.event('generate_lead', { method: 'contact_form' });
      this.done();
    } catch {
      this.status.set('error');
    }
  }

  private done(): void {
    this.status.set('sent');
    this.submitted.set(false);
    this.form.reset();
  }
}
