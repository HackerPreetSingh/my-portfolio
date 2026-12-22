import { DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../environments/environment';

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; }
}

/**
 * Free visitor stats with Google Analytics 4.
 * - Off until `gaMeasurementId` is set (environment.prod.ts), so local development isn't counted.
 * - Loaded only after the page has finished loading and the browser is idle: no speed cost.
 * - GA4 "enhanced measurement" already records page views, scrolling and outbound link clicks.
 *   On top of that, any element with `data-track="event_name"` (and optional `data-track-label`)
 *   sends a named event, e.g. resume_click, project_link, social_click.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly doc = inject(DOCUMENT);
  private readonly id = (environment as { gaMeasurementId?: string }).gaMeasurementId ?? '';
  private readonly enabled = isPlatformBrowser(inject(PLATFORM_ID)) && /^G-[A-Z0-9]+$/.test(this.id);
  private started = false;

  /** Call once at start-up. */
  init(): void {
    if (!this.enabled || this.started) return;
    this.started = true;

    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function gtag() { window.dataLayer!.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', this.id);

    const load = () => {
      const s = this.doc.createElement('script');
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${this.id}`;
      this.doc.head.appendChild(s);
    };
    const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 4000 }) : setTimeout(load, 1500));
    if (this.doc.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });

    // One listener for every [data-track] element on the page.
    this.doc.addEventListener('click', e => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
      if (!el) return;
      this.event(el.dataset['track']!, {
        label: el.dataset['trackLabel'] ?? el.textContent?.trim().slice(0, 80) ?? '',
        link_url: (el as HTMLAnchorElement).href ?? undefined,
      });
    }, { capture: true });
  }

  /** Sends a custom event (no-op when analytics is off). */
  event(name: string, params: Record<string, unknown> = {}): void {
    if (this.enabled) window.gtag?.('event', name, params);
  }
}
