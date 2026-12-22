import { ChangeDetectionStrategy, Component, PLATFORM_ID, afterNextRender, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';
import { AnalyticsService } from '../../core/analytics.service';
import { IconComponent } from '../../shared/icon.component';
import { highlightJson } from './json-highlight';

interface Endpoint {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  summary: string;
  description: string;
  simulated?: boolean;
}

const SITE = 'https://singh-hempreet.web.app';
const BASE = `${SITE}/api/v1`;

const ENDPOINTS: Endpoint[] = [
  { id: 'index', method: 'GET', path: '/api/v1', summary: 'Service info', description: 'Version, status and links to every resource. Start here.' },
  { id: 'profile', method: 'GET', path: '/api/v1/profile', summary: 'Profile', description: 'Who I am: headline, current role, about, impact numbers, links.' },
  { id: 'experience', method: 'GET', path: '/api/v1/experience', summary: 'Experience', description: 'Jobs, newest first, with highlights and tech stack. `end: null` means current.' },
  { id: 'skills', method: 'GET', path: '/api/v1/skills', summary: 'Skills', description: 'Skills grouped by category.' },
  { id: 'projects', method: 'GET', path: '/api/v1/projects', summary: 'Projects', description: 'Side projects with repo and live links.' },
  { id: 'education', method: 'GET', path: '/api/v1/education', summary: 'Education', description: 'Degree and schooling.' },
  { id: 'achievements', method: 'GET', path: '/api/v1/achievements', summary: 'Achievements', description: 'Awards and certifications.' },
  { id: 'testimonials', method: 'GET', path: '/api/v1/testimonials', summary: 'Testimonials', description: 'What managers and colleagues say (from LinkedIn recommendations).' },
  { id: 'hire', method: 'POST', path: '/api/v1/hire', summary: 'Hire me', description: 'Start a conversation about a role or project.', simulated: true },
];

type Lang = 'curl' | 'js' | 'java';

interface Result { status: number; statusText: string; ms: number; bytes: number; html: string; }

@Component({
  selector: 'app-api-page',
  imports: [IconComponent, RouterLink],
  templateUrl: './api-page.component.html',
  styleUrl: './api-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiPageComponent {
  protected readonly endpoints = ENDPOINTS;
  protected readonly base = BASE;
  protected readonly selected = signal<Endpoint>(ENDPOINTS[1]);
  protected readonly lang = signal<Lang>('curl');
  protected readonly loading = signal(false);
  protected readonly result = signal<Result | null>(null);
  protected readonly copied = signal('');

  private readonly analytics = inject(AnalyticsService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly snippet = computed(() => {
    const e = this.selected();
    const url = SITE + e.path;
    if (e.method === 'POST') {
      return {
        curl: `curl -X POST ${url} \\\n  -H "Content-Type: application/json" \\\n  -d '{"role": "Senior Backend Engineer", "company": "You"}'`,
        js: `await fetch("${url}", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ role: "Senior Backend Engineer", company: "You" }),\n});`,
        java: `var body = """\n    {"role": "Senior Backend Engineer", "company": "You"}""";\nvar request = HttpRequest.newBuilder(URI.create("${url}"))\n    .header("Content-Type", "application/json")\n    .POST(HttpRequest.BodyPublishers.ofString(body))\n    .build();\nHttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());`,
      }[this.lang()];
    }
    return {
      curl: `curl ${url}`,
      js: `const res = await fetch("${url}");\nconst data = await res.json();`,
      java: `// Java 21: virtual threads optional, JSON parsing up to you 😉\nvar client = HttpClient.newHttpClient();\nvar request = HttpRequest.newBuilder(URI.create("${url}")).GET().build();\nString json = client.send(request, HttpResponse.BodyHandlers.ofString()).body();`,
    }[this.lang()];
  });

  constructor() {
    inject(SeoService).setPage({
      path: '/api',
      title: 'Hempreet as a Service: a JSON API of my career | Hempreet Singh',
      description: 'A public, read-only REST API about Hempreet Singh, Technical Lead (Java, Spring Boot, Quarkus, Kafka): profile, experience, skills, projects and testimonials as JSON. curl it.',
    });
    afterNextRender(() => {
      const fromHash = ENDPOINTS.find(e => e.id === location.hash.slice(1));
      if (fromHash) this.selected.set(fromHash);
      this.send();
    });
  }

  protected select(e: Endpoint): void {
    this.selected.set(e);
    this.result.set(null);
    if (this.isBrowser) history.replaceState(null, '', `#${e.id}`);
    this.send();
  }

  protected async send(): Promise<void> {
    const e = this.selected();
    this.loading.set(true);
    const t0 = performance.now();
    try {
      if (e.simulated) {
        await new Promise(r => setTimeout(r, 350));
        const body = {
          status: 'Created',
          message: 'Thanks for your interest! This endpoint is a joke, but the offer is real.',
          next: { contactForm: `${SITE}/#contact`, linkedin: 'https://www.linkedin.com/in/hempreet-singh/' },
          tip: 'sudo hire hempreet  ← try it in the terminal (press ` anywhere)',
        };
        const text = JSON.stringify(body, null, 2);
        this.result.set({ status: 201, statusText: 'Created', ms: Math.round(performance.now() - t0), bytes: text.length, html: highlightJson(text) });
        this.analytics.event('api_try', { endpoint: e.id });
        return;
      }
      // Pretty URL on Firebase Hosting; falls back to the .json file during local development.
      let res = await fetch(e.path, { headers: { Accept: 'application/json' } });
      if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) res = await fetch(`${e.path.replace(/\/v1$/, '/v1/index')}.json`);
      const text = await res.text();
      let pretty = text;
      try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch { /* show as-is */ }
      this.result.set({
        status: res.status, statusText: res.statusText || (res.ok ? 'OK' : 'Error'),
        ms: Math.round(performance.now() - t0), bytes: new Blob([text]).size, html: highlightJson(pretty),
      });
      this.analytics.event('api_try', { endpoint: e.id });
    } catch {
      this.result.set({ status: 0, statusText: 'Network error', ms: Math.round(performance.now() - t0), bytes: 0, html: 'Could not reach the API. Are you offline?' });
    } finally {
      this.loading.set(false);
    }
  }

  protected async copy(text: string, what: string): Promise<void> {
    try { await navigator.clipboard.writeText(text); this.copied.set(what); setTimeout(() => this.copied.set(''), 1600); } catch { /* clipboard blocked */ }
  }

  protected size(bytes: number): string {
    return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} kB`;
  }
}
