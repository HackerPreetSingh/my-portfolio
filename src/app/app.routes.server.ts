import { RenderMode, ServerRoute } from '@angular/ssr';
import experience from '../content/experience.json';
import projects from '../content/projects.json';

const visible = (items: { id: string; visible?: boolean }[]) => items.filter(i => i.visible !== false).map(i => ({ id: i.id }));

/**
 * Every page is prerendered to static HTML at build time (Firebase Hosting serves the files).
 * Case studies added later in the admin still work: firebase.json falls back to the client-side app.
 */
export const serverRoutes: ServerRoute[] = [
  { path: 'work/:id', renderMode: RenderMode.Prerender, getPrerenderParams: async () => visible(experience) },
  { path: 'projects/:id', renderMode: RenderMode.Prerender, getPrerenderParams: async () => visible(projects) },
  { path: '**', renderMode: RenderMode.Prerender },
];
