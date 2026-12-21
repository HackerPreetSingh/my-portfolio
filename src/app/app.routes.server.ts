import { RenderMode, ServerRoute } from '@angular/ssr';

/** Every page is prerendered to static HTML at build time; Firebase Hosting serves the files. */
export const serverRoutes: ServerRoute[] = [
  { path: '**', renderMode: RenderMode.Prerender },
];
