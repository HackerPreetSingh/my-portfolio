import { Achievement, Education, Experience, Profile, Project, Skill, Testimonial } from '../core/models';
import { formatMonth } from '../core/dates';

/** Everything the terminal can read. */
export interface TerminalContext {
  profile: Profile;
  experience: Experience[];
  projects: Project[];
  skills: Skill[];
  education: Education[];
  awards: Achievement[];
  certifications: Achievement[];
  testimonials: Testimonial[];
  sections: { id: string; label: string }[];
  resumeUrl: string;
}

/** Side effects the terminal asks the UI to perform. */
export type TerminalEffect =
  | { type: 'navigate'; url: string }
  | { type: 'open'; url: string }
  | { type: 'theme'; value: 'light' | 'dark' | 'toggle' }
  | { type: 'fetch'; url: string }
  | { type: 'clear' }
  | { type: 'exit' };

export interface CommandResult {
  lines: string[];
  effect?: TerminalEffect;
}

export const COMMANDS: Record<string, string> = {
  help: 'list commands',
  whoami: 'who is this?',
  neofetch: 'system info, but about me',
  ls: 'list things: ls [projects|experience|skills|education|awards|testimonials]',
  cat: 'read a file: cat about.txt | cat resume.pdf | cat projects/<id>',
  open: 'open a link: open github | linkedin | resume | api | <project-id>',
  cd: 'jump to a section: cd projects | cd contact | cd api | cd ~',
  curl: 'call my API: curl /api/v1/skills',
  theme: 'switch theme: theme [light|dark]',
  contact: 'how to reach me',
  history: 'commands you typed',
  echo: 'print text',
  date: 'current date and time',
  clear: 'clear the screen',
  exit: 'close the terminal',
};

const DIRS = ['projects', 'experience', 'skills', 'education', 'awards', 'testimonials'];

const wrap = (text: string, width = 72): string[] => {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      if ((line + ' ' + word).trim().length > width) { out.push(line); line = word; }
      else line = (line + ' ' + word).trim();
    }
    out.push(line);
  }
  return out;
};

const flows = (arch?: { nodes: { id: string; label: string }[]; flows?: { path: string[]; label?: string }[] }): string[] => {
  if (!arch?.flows?.length) return [];
  const name = new Map(arch.nodes.map(n => [n.id, n.label]));
  return ['', 'architecture:', ...arch.flows.map(f => `  ${f.label ? f.label + ': ' : ''}${f.path.map(p => name.get(p) ?? p).join(' → ')}`)];
};

const current = (ctx: TerminalContext) => ctx.experience.find(e => !e.endDate);
const socials = (ctx: TerminalContext) => Object.fromEntries(ctx.profile.socials.map(s => [s.platform, s.url]));

function ls(arg: string, ctx: TerminalContext): string[] {
  const dir = arg.replace(/\/$/, '');
  switch (dir) {
    case '':
    case '~':
    case '.':
      return ['about.txt   resume.pdf   api/', DIRS.map(d => `${d}/`).join('   ')];
    case 'projects':
      return ctx.projects.map(p => `${p.id.padEnd(22)} ${p.title}${p.featured ? '  ★' : ''}  (${p.techStack.slice(0, 3).join(', ')})`);
    case 'experience':
      return ctx.experience.map(e => `${e.id.padEnd(14)} ${formatMonth(e.startDate)} → ${formatMonth(e.endDate)}   ${e.role} @ ${e.company}`);
    case 'skills': {
      const groups = new Map<string, string[]>();
      for (const s of ctx.skills) groups.set(s.category || 'Other', [...(groups.get(s.category || 'Other') ?? []), s.name]);
      return [...groups].flatMap(([c, names]) => wrap(`${c}: ${names.join(', ')}`, 86));
    }
    case 'education':
      return ctx.education.map(e => `${(e.course || e.title)} · ${e.institution}${e.year ? ` (${e.year})` : ''}`);
    case 'awards':
      return [...ctx.awards.map(a => `🏆 ${a.title} · ${a.issuer} ${a.year}`), ...ctx.certifications.map(c => `📜 ${c.title} · ${c.issuer} ${c.year}`)];
    case 'testimonials':
      return ctx.testimonials.map(t => `${t.id.padEnd(26)} ${t.name}${t.role ? `, ${t.role}` : ''}`);
    case 'api':
      return ['GET /api/v1   (try: curl /api/v1/profile)'];
    default:
      return [`ls: cannot access '${arg}': No such file or directory`];
  }
}

function cat(arg: string, ctx: TerminalContext): CommandResult {
  const [dir, id] = arg.split('/');
  if (!arg) return { lines: ['cat: missing file. Try: cat about.txt'] };
  if (arg === 'about.txt' || arg === 'about') return { lines: wrap(ctx.profile.aboutTextAnswer) };
  if (arg === 'resume.pdf' || arg === 'resume') {
    return ctx.resumeUrl
      ? { lines: ['resume.pdf is a binary file. Opening it in a new tab…'], effect: { type: 'open', url: ctx.resumeUrl } }
      : { lines: ['resume.pdf: not available right now.'] };
  }
  if (dir === 'projects' && id) {
    const p = ctx.projects.find(x => x.id === id);
    if (!p) return { lines: [`cat: ${arg}: No such file`] };
    return { lines: [`${p.title}`, `${'─'.repeat(p.title.length)}`, ...wrap(p.description || p.summary), '', `tech: ${p.techStack.join(', ')}`,
      ...flows(p.architecture), ...(p.repoUrl ? [`code: ${p.repoUrl}`] : []), ...(p.liveUrl ? [`live: ${p.liveUrl}`] : []), `case study: open ${p.id}  (or cd /projects/${p.id})`] };
  }
  if (dir === 'experience' && id) {
    const e = ctx.experience.find(x => x.id === id);
    if (!e) return { lines: [`cat: ${arg}: No such file`] };
    return { lines: [`${e.role} @ ${e.company}  (${formatMonth(e.startDate)} → ${formatMonth(e.endDate)})`, ...(e.project ? [e.project] : []), '',
      ...e.highlights.flatMap(h => wrap(`• ${h}`)), '', `stack: ${e.techStack.join(', ')}`, ...flows(e.architecture)] };
  }
  if (dir === 'testimonials' && id) {
    const t = ctx.testimonials.find(x => x.id === id);
    if (!t) return { lines: [`cat: ${arg}: No such file`] };
    return { lines: [...wrap(`“${t.quote}”`), '', `— ${t.name}${t.role ? `, ${t.role}` : ''}${t.company ? ` · ${t.company}` : ''}`] };
  }
  if (DIRS.includes(dir)) return { lines: [`cat: ${arg}: Is a directory. Try: ls ${dir}`] };
  return { lines: [`cat: ${arg}: No such file or directory`] };
}

function open(arg: string, ctx: TerminalContext): CommandResult {
  const links = socials(ctx);
  const target = arg.toLowerCase();
  if (!target) return { lines: ['open: what should I open? Try: open github'] };
  if (target === 'resume' || target === 'resume.pdf') return cat('resume.pdf', ctx);
  if (target === 'api') return { lines: ['Opening the API docs…'], effect: { type: 'navigate', url: '/api' } };
  if (links[target]) return { lines: [`Opening ${target}…`], effect: { type: 'open', url: links[target] } };
  const p = ctx.projects.find(x => x.id === target);
  if (p) return { lines: [`Opening the ${p.title} case study…`], effect: { type: 'navigate', url: `/projects/${p.id}` } };
  const job = ctx.experience.find(x => x.id === target);
  if (job) return { lines: [`Opening ${job.company}…`], effect: { type: 'navigate', url: `/work/${job.id}` } };
  return { lines: [`open: ${arg}: not found. Try: open github | linkedin | resume | api | <project-id>`] };
}

function uptimeYears(ctx: TerminalContext): number {
  const jobs = ctx.experience.filter(e => !/intern|trainee/i.test(`${e.employmentType} ${e.role}`));
  const first = (jobs.length ? jobs : ctx.experience).map(e => e.startDate).sort()[0];
  return first ? Math.max(0, new Date().getFullYear() - Number(first.slice(0, 4))) : 0;
}

function neofetch(ctx: TerminalContext): string[] {
  const job = current(ctx);
  const art = ['  _   _ ____  ', ' | | | / ___| ', ' | |_| \\___ \\ ', ' |  _  |___) |', ' |_| |_|____/ ', '              '];
  const info = [
    `${ctx.profile.name.toLowerCase().replace(/\s+/g, '')}@portfolio`,
    '─'.repeat(20),
    `Role:     ${ctx.profile.headline}${job ? ` @ ${job.company}` : ''}`,
    `Uptime:   ${uptimeYears(ctx)}+ years in production`,
    `Stack:    ${(job?.techStack ?? []).slice(0, 4).join(', ')}`,
    `Projects: ${ctx.projects.length}   Skills: ${ctx.skills.length}`,
  ];
  return art.map((a, i) => `${a}  ${info[i] ?? ''}`);
}

/** Runs one terminal line. Pure: everything it needs comes from `ctx`. */
export function runCommand(input: string, ctx: TerminalContext, history: string[] = []): CommandResult {
  const line = input.trim();
  if (!line) return { lines: [] };
  const [rawCmd, ...args] = line.split(/\s+/);
  const cmd = rawCmd.toLowerCase();
  const arg = args.join(' ');
  const job = current(ctx);

  switch (cmd) {
    case 'help':
    case '?':
      return { lines: ['Available commands:', ...Object.entries(COMMANDS).map(([c, d]) => `  ${c.padEnd(9)} ${d}`), '', 'Tip: ↑/↓ for history, Tab to complete, Esc to close.'] };
    case 'whoami':
      return { lines: [`${ctx.profile.name}: ${ctx.profile.headline}${job ? ` @ ${job.company}` : ''}`, ...wrap(ctx.profile.tagline)] };
    case 'neofetch':
      return { lines: neofetch(ctx) };
    case 'ls':
    case 'dir':
      return { lines: ls(arg, ctx) };
    case 'cat':
    case 'less':
    case 'more':
      return cat(arg, ctx);
    case 'open':
      return open(arg, ctx);
    case 'cd': {
      const to = arg.replace(/\/$/, '').toLowerCase();
      if (!to || to === '~' || to === '/' || to === 'home') return { lines: [], effect: { type: 'navigate', url: '/' } };
      if (to === 'api') return { lines: [], effect: { type: 'navigate', url: '/api' } };
      const m = /^\/?(projects|work)\/([\w-]+)$/.exec(to);
      if (m) return { lines: [], effect: { type: 'navigate', url: `/${m[1]}/${m[2]}` } };
      const section = ctx.sections.find(s => s.id === to || s.label.toLowerCase() === to);
      return section ? { lines: [], effect: { type: 'navigate', url: `/#${section.id}` } } : { lines: [`cd: no such section: ${arg}`] };
    }
    case 'curl':
    case 'http':
    case 'wget': {
      const path = arg.replace(/^-\w+\s+/, '').replace(/^https?:\/\/[^/]+/, '') || '/api/v1';
      if (!path.startsWith('/api/v1')) return { lines: [`curl: only my own API is reachable from here. Try: curl /api/v1`] };
      return { lines: [`GET ${path}`], effect: { type: 'fetch', url: path } };
    }
    case 'theme':
      if (arg && arg !== 'light' && arg !== 'dark') return { lines: ['usage: theme [light|dark]'] };
      return { lines: [`Switching theme${arg ? ` to ${arg}` : ''}…`], effect: { type: 'theme', value: (arg as 'light' | 'dark') || 'toggle' } };
    case 'contact':
    case 'email':
      return { lines: ['Best ways to reach me:', ...ctx.profile.socials.filter(s => ['linkedin', 'github'].includes(s.platform)).map(s => `  ${s.label.padEnd(9)} ${s.url}`), '  Form      cd contact'] };
    case 'hire':
      return { lines: ['Great choice. Taking you to the contact form…'], effect: { type: 'navigate', url: '/#contact' } };
    case 'sudo':
      if (/^hire\b/i.test(arg)) {
        return { lines: ['[sudo] password for recruiter: ••••••••', 'Permission granted ✓', 'Hiring Hempreet… opening the contact form.'], effect: { type: 'navigate', url: '/#contact' } };
      }
      return { lines: [`${cmd}: you are not in the sudoers file. This incident will be reported. 😄`] };
    case 'rm':
      return { lines: ['rm: permission denied. This portfolio is load-bearing. 😄'] };
    case 'history':
      return { lines: history.length ? history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`) : ['(no history yet)'] };
    case 'echo':
      return { lines: [arg] };
    case 'date':
      return { lines: [new Date().toString()] };
    case 'pwd':
      return { lines: ['/home/hempreet/portfolio'] };
    case 'java':
    case 'mvn':
    case 'gradle':
      return { lines: ['BUILD SUCCESSFUL in 0.8s 🚀  (it always is when I write it)'] };
    case 'clear':
    case 'cls':
      return { lines: [], effect: { type: 'clear' } };
    case 'exit':
    case 'quit':
    case 'q':
      return { lines: [], effect: { type: 'exit' } };
    default:
      return { lines: [`command not found: ${rawCmd}. Type "help" to see what I can do.`] };
  }
}

/** Tab completion: returns the completed line, or the list of options when ambiguous. */
export function complete(input: string, ctx: TerminalContext): { line: string; options: string[] } {
  const parts = input.split(/\s+/);
  const pick = (prefix: string, options: string[]) => options.filter(o => o.startsWith(prefix.toLowerCase()));
  let options: string[];
  if (parts.length <= 1) options = pick(parts[0] ?? '', Object.keys(COMMANDS));
  else {
    const [cmd, ...rest] = parts;
    const word = rest.join(' ');
    const fileTargets = ['about.txt', 'resume.pdf', ...ctx.projects.map(p => `projects/${p.id}`), ...ctx.experience.map(e => `experience/${e.id}`), ...ctx.testimonials.map(t => `testimonials/${t.id}`)];
    const byCmd: Record<string, string[]> = {
      ls: [...DIRS, 'api'],
      cat: fileTargets,
      open: ['github', 'linkedin', 'resume', 'api', ...ctx.projects.map(p => p.id)],
      cd: ['api', '~', ...ctx.sections.map(s => s.id)],
      curl: ['/api/v1', '/api/v1/profile', '/api/v1/experience', '/api/v1/skills', '/api/v1/projects', '/api/v1/education', '/api/v1/achievements', '/api/v1/testimonials'],
      theme: ['light', 'dark'],
    };
    options = pick(word, byCmd[cmd.toLowerCase()] ?? []).map(o => `${cmd} ${o}`);
  }
  if (options.length === 1) return { line: options[0] + (parts.length <= 1 ? ' ' : ''), options: [] };
  if (options.length > 1) {
    let common = options[0];
    for (const o of options) while (!o.startsWith(common)) common = common.slice(0, -1);
    return { line: common.length > input.length ? common : input, options: options.map(o => o.split(' ').pop()!) };
  }
  return { line: input, options: [] };
}
