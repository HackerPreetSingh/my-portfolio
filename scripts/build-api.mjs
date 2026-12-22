#!/usr/bin/env node
/**
 * "Hempreet as a Service": turns src/content/*.json into a small, public, read-only JSON API
 * served by Firebase Hosting at https://singh-hempreet.web.app/api/v1/…  (docs page: /api)
 *
 * Runs automatically before `npm run build` / `npm start` (prebuild / prestart).
 * Output: public/api/v1/*.json (generated, git-ignored). Pretty URLs come from firebase.json rewrites.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readLocal, readLocalVersion } from './lib/content-store.mjs';

const SITE = process.env.SITE_URL || 'https://singh-hempreet.web.app';
const BASE = `${SITE}/api/v1`;
const OUT = join(ROOT, 'public', 'api', 'v1');

const abs = p => !p ? null : /^https?:\/\//.test(p) ? p : `${SITE}/${String(p).replace(/^(\.\.\/|\.\/|\/)+/, '')}`;
const shown = name => readLocal(name)
  .filter(i => i.visible !== false)
  .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
const ym = s => s || null;

const p = readLocal('profile')[0];
const experience = shown('experience');
const current = experience.find(e => !e.endDate);

const resources = {
  profile: {
    name: p.name,
    headline: p.headline,
    currentRole: current ? { title: current.role, company: current.company, since: current.startDate } : null,
    tagline: p.tagline,
    about: p.aboutTextAnswer,
    location: p.location || null,
    openToWork: Boolean(p.openToWork),
    roles: p.roles ?? [],
    impact: (p.impact ?? []).map(l => { const [value, ...rest] = l.split('|'); return { value: value.trim(), label: rest.join('|').trim() }; }),
    resume: abs(p.resumeLink),
    photo: abs(p.profileImageUrl),
    links: Object.fromEntries((p.socials ?? []).map(s => [s.platform, s.url])),
  },
  experience: experience.map(e => ({
    id: e.id, company: e.company, role: e.role, type: e.employmentType,
    start: ym(e.startDate), end: ym(e.endDate), current: !e.endDate,
    location: e.location || null, context: e.project || null,
    highlights: e.highlights ?? [], techStack: e.techStack ?? [],
    companyUrl: e.companyUrl || null, logo: abs(e.logoUrl),
    challenge: e.challenge || null, results: e.results ?? [], architecture: e.architecture ?? null,
    caseStudy: `${SITE}/work/${e.id}`,
  })),
  skills: Object.entries(shown('skills').reduce((acc, s) => {
    (acc[s.category || 'Other'] ??= []).push(s.name); return acc;
  }, {})).map(([category, skills]) => ({ category, skills })),
  projects: shown('projects').map(x => ({
    id: x.id, title: x.title, summary: x.summary, description: x.description,
    techStack: x.techStack ?? [], featured: Boolean(x.featured),
    repo: x.repoUrl || null, live: x.liveUrl || null, image: abs(x.imageUrl),
    challenge: x.challenge || null, results: x.results ?? [], architecture: x.architecture ?? null,
    caseStudy: `${SITE}/projects/${x.id}`,
  })),
  education: shown('education').map(e => ({
    id: e.id, level: e.title, course: e.course || null, institution: e.institution,
    years: e.year || null, score: e.score ? `${e.score}` : null, scoreType: e.scoreLabel || null, website: e.website || null,
  })),
  achievements: {
    awards: shown('awards').map(a => ({ id: a.id, title: a.title, issuer: a.issuer, year: a.year, description: a.description || null, credential: a.credentialUrl || null })),
    certifications: shown('certifications').map(a => ({ id: a.id, title: a.title, issuer: a.issuer, year: a.year, credential: a.credentialUrl || null })),
  },
  testimonials: shown('testimonials').map(t => ({
    id: t.id, name: t.name, role: t.role || null, company: t.company || null, relationship: t.relationship || null, quote: t.quote,
  })),
};

const index = {
  service: 'Hempreet as a Service',
  version: '1.0.0',
  description: `A public, read-only JSON API about ${p.name}: ${p.headline}${current ? ` @ ${current.company}` : ''}.`,
  docs: `${SITE}/api`,
  status: p.openToWork ? 'open to new opportunities' : 'happily employed, always up for an interesting conversation',
  updatedAt: readLocalVersion() || new Date().toISOString(),
  endpoints: Object.fromEntries(Object.keys(resources).map(k => [k, `${BASE}/${k}`])),
  hire: { method: 'POST', url: `${BASE}/hire`, note: 'Not a real endpoint. Use the contact form instead.', contact: `${SITE}/#contact` },
};

mkdirSync(OUT, { recursive: true });
const write = (name, data) => writeFileSync(join(OUT, `${name}.json`), JSON.stringify(data, null, 2) + '\n');
write('index', index);
for (const [name, data] of Object.entries(resources)) write(name, data);
console.log(`✔ API: ${Object.keys(resources).length + 1} endpoints → public/api/v1/`);

// ---------- sitemap.xml (every page, including each case study) ----------
const day = (readLocalVersion() || new Date().toISOString()).slice(0, 10);
const pages = [
  ['/', '1.0'], ['/api', '0.5'],
  ...experience.map(e => [`/work/${e.id}`, '0.8']),
  ...shown('projects').map(x => [`/projects/${x.id}`, '0.7']),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([path, priority]) => `  <url>\n    <loc>${SITE}${path === '/' ? '/' : path}</loc>\n    <lastmod>${day}</lastmod>\n    <priority>${priority}</priority>\n  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(ROOT, 'public', 'sitemap.xml'), sitemap);
console.log(`✔ sitemap.xml: ${pages.length} pages`);
