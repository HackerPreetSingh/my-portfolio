/**
 * Field definitions for the admin editor. Types:
 *   text, textarea, url, number, bool, month (YYYY-MM), list (one per line),
 *   tags (comma separated), select, image (asset path + upload), socials, json (validated JSON)
 * `label` builds the list row title; `folder` is where uploaded images are saved.
 */
export const SCHEMA = {
  profile: {
    title: 'Profile', single: true, icon: '👤', folder: 'self',
    fields: [
      { key: 'name', type: 'text', required: true },
      { key: 'headline', type: 'text', hint: 'Shown next to the rotating roles, e.g. "Technical Lead"' },
      { key: 'roles', type: 'list', hint: 'Typewriter roles in the hero, one per line' },
      { key: 'tagline', type: 'textarea' },
      { key: 'aboutTextQuestion', type: 'text', label: 'About heading' },
      { key: 'aboutTextAnswer', type: 'textarea', label: 'About text', rows: 7 },
      { key: 'resumeLink', type: 'url', label: 'Resume link' },
      { key: 'profileImageUrl', type: 'image', label: 'Photo' },
      { key: 'email', type: 'text', hint: 'Leave empty to keep your email off the site' },
      { key: 'location', type: 'text' },
      { key: 'openToWork', type: 'bool', label: 'Show "Open to opportunities" badge' },
      { key: 'socials', type: 'socials' },
      { key: 'impact', type: 'list', label: 'Impact numbers', rows: 7, hint: 'One per line: value | label, e.g. "200K+ | order updates per month". Shown as animated counters.' },
    ],
  },
  experience: {
    title: 'Experience', icon: '💼', folder: 'experience', idFrom: 'company',
    label: i => `${i.role} · ${i.company}`, sub: i => `${i.startDate} → ${i.endDate || 'present'}`,
    fields: [
      { key: 'company', type: 'text', required: true },
      { key: 'role', type: 'text', required: true },
      { key: 'employmentType', type: 'select', options: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'] },
      { key: 'startDate', type: 'month', required: true },
      { key: 'endDate', type: 'month', hint: 'Empty = current job' },
      { key: 'location', type: 'text' },
      { key: 'logoUrl', type: 'image', label: 'Logo' },
      { key: 'companyUrl', type: 'url' },
      { key: 'project', type: 'text', hint: 'e.g. "Client: Nike · Order Fulfilment"' },
      { key: 'highlights', type: 'list', rows: 10, hint: 'One bullet per line (first 3 are shown before "Show more")' },
      { key: 'techStack', type: 'tags' },
      { key: 'challenge', type: 'textarea', rows: 3, hint: 'Case study: the problem or context, 1–2 sentences' },
      { key: 'results', type: 'list', rows: 4, hint: 'Case study: outcomes, one per line (numbers help)' },
      { key: 'architecture', type: 'json', rows: 14, label: 'Architecture diagram (JSON)', hint: 'nodes: {id, label, sub, kind, x, y, note} · edges: {from, to, label, dashed} · flows: {path: [ids], label}. kind = user | client | service | gateway | queue | db | external | ai | infra | observability | legacy' },
    ],
  },
  projects: {
    title: 'Projects', icon: '🧩', folder: 'projects', idFrom: 'title',
    label: i => i.title, sub: i => (i.techStack ?? []).slice(0, 4).join(' · '),
    fields: [
      { key: 'title', type: 'text', required: true },
      { key: 'summary', type: 'text', hint: 'One line' },
      { key: 'description', type: 'textarea', rows: 5 },
      { key: 'techStack', type: 'tags' },
      { key: 'imageUrl', type: 'image', label: 'Screenshot', hint: 'Empty = generated cover' },
      { key: 'repoUrl', type: 'url', label: 'GitHub URL' },
      { key: 'liveUrl', type: 'url', label: 'Live URL' },
      { key: 'featured', type: 'bool', label: 'Featured (shown first, with a badge)' },
      { key: 'challenge', type: 'textarea', rows: 3, hint: 'Case study: the problem or context, 1–2 sentences' },
      { key: 'results', type: 'list', rows: 4, hint: 'Case study: outcomes, one per line (numbers help)' },
      { key: 'architecture', type: 'json', rows: 14, label: 'Architecture diagram (JSON)', hint: 'nodes: {id, label, sub, kind, x, y, note} · edges: {from, to, label, dashed} · flows: {path: [ids], label}. kind = user | client | service | gateway | queue | db | external | ai | infra | observability | legacy' },
    ],
  },
  skills: {
    title: 'Skills', icon: '🛠️', idFrom: 'name',
    label: i => i.name, sub: i => i.category ?? '',
    fields: [
      { key: 'name', type: 'text', required: true },
      { key: 'category', type: 'text', suggest: true, hint: 'Skills are grouped by category' },
    ],
  },
  education: {
    title: 'Education', icon: '🎓', folder: 'educationInstitutions', idFrom: 'institution',
    label: i => i.course || i.title, sub: i => i.institution,
    fields: [
      { key: 'title', type: 'text', required: true, hint: 'e.g. "Bachelor\'s Degree", "12th Standard"' },
      { key: 'course', type: 'text' },
      { key: 'institution', type: 'text', required: true },
      { key: 'score', type: 'text' },
      { key: 'scoreLabel', type: 'text', hint: 'e.g. Percentage, CGPA' },
      { key: 'year', type: 'text', hint: 'e.g. "2017 – 2021"' },
      { key: 'details', type: 'text' },
      { key: 'imageUrl', type: 'image', label: 'Image' },
      { key: 'website', type: 'url' },
    ],
  },
  awards: {
    title: 'Awards', icon: '🏆', idFrom: 'title',
    label: i => i.title, sub: i => `${i.issuer} · ${i.year}`,
    fields: [
      { key: 'title', type: 'text', required: true },
      { key: 'issuer', type: 'text' },
      { key: 'year', type: 'text' },
      { key: 'description', type: 'textarea' },
      { key: 'credentialUrl', type: 'url' },
    ],
  },
  certifications: {
    title: 'Certifications', icon: '📜', idFrom: 'title',
    label: i => i.title, sub: i => `${i.issuer} · ${i.year}`,
    fields: [
      { key: 'title', type: 'text', required: true },
      { key: 'issuer', type: 'text' },
      { key: 'year', type: 'text' },
      { key: 'description', type: 'textarea' },
      { key: 'credentialUrl', type: 'url' },
    ],
  },
};

SCHEMA.testimonials = {
  title: 'Testimonials', icon: '💬', folder: 'testimonials', idFrom: 'name',
  label: i => i.name, sub: i => [i.role, i.company].filter(Boolean).join(' · '),
  fields: [
    { key: 'name', type: 'text', required: true },
    { key: 'quote', type: 'textarea', required: true, rows: 5, hint: 'Paste a LinkedIn recommendation or a quote (ask permission first)' },
    { key: 'role', type: 'text', hint: 'e.g. "Engineering Manager"' },
    { key: 'company', type: 'text' },
    { key: 'relationship', type: 'text', hint: 'e.g. "Managed Hempreet at Infosys"' },
    { key: 'avatarUrl', type: 'image', label: 'Photo', hint: 'Optional; initials are shown otherwise' },
    { key: 'linkedinUrl', type: 'url', label: 'LinkedIn URL' },
  ],
};

/** Serialisable copy for the browser (functions → source strings). */
export function schemaForClient() {
  return JSON.parse(JSON.stringify(SCHEMA, (k, v) => typeof v === 'function' ? v.toString() : v));
}
