import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

const SITE = 'https://singh-hempreet.web.app';
const DEFAULT_TITLE = 'Hempreet Singh — Technical Lead | Java, Spring Boot, Quarkus & Microservices';
const DEFAULT_DESCRIPTION = 'Hempreet Singh is a Technical Lead at HCLTech with 5+ years building Java backend and microservices (Spring Boot, Quarkus, Kafka, GCP, AWS) for banking and global retail. Projects, experience and skills.';

/** Per-page title, description and canonical URL (also applied when prerendering). */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly doc = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  setPage(opts: { path: string; title?: string; description?: string }): void {
    const url = SITE + opts.path;
    const title = opts.title ?? DEFAULT_TITLE;
    const description = opts.description ?? DEFAULT_DESCRIPTION;
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:title', content: opts.title ?? 'Hempreet Singh — Technical Lead, Java & Microservices' });
    this.meta.updateTag({ name: 'twitter:title', content: opts.title ?? 'Hempreet Singh — Technical Lead, Java & Microservices' });
    this.doc.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  }
}
