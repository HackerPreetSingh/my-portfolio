import { TerminalContext, complete, runCommand } from './terminal-commands';

const ctx: TerminalContext = {
  profile: {
    id: 'main', name: 'Hempreet Singh', headline: 'Technical Lead', roles: [], tagline: 'Builds Java backends.',
    aboutTextQuestion: 'Who?', aboutTextAnswer: 'About me text.', resumeLink: 'https://example.com/cv.pdf',
    profileImageUrl: '', socials: [{ platform: 'github', label: 'GitHub', url: 'https://github.com/x' }],
  },
  experience: [{ id: 'hcl', company: 'HCLTech', role: 'Technical Lead', employmentType: 'Full-time', startDate: '2026-03', endDate: null,
    logoUrl: '', highlights: ['Led 5 engineers'], techStack: ['Java', 'Quarkus'], displayOrder: 1 }],
  projects: [{ id: 'logsage-ai', title: 'LogSage AI', summary: 'Logs', description: 'AI log analysis', techStack: ['Java'], imageUrl: '',
    repoUrl: 'https://github.com/x/logsage', displayOrder: 1 }],
  skills: [{ id: 'java', name: 'Java', category: 'Languages', displayOrder: 1 }],
  education: [], awards: [], certifications: [], testimonials: [],
  sections: [{ id: 'projects', label: 'Projects' }, { id: 'contact', label: 'Contact' }],
  resumeUrl: 'https://example.com/cv.pdf',
};

describe('terminal commands', () => {
  it('whoami mentions the current company', () => {
    expect(runCommand('whoami', ctx).lines[0]).toBe('Hempreet Singh: Technical Lead @ HCLTech');
  });

  it('ls projects lists project ids', () => {
    expect(runCommand('ls projects', ctx).lines[0]).toContain('logsage-ai');
  });

  it('cat a project prints its details', () => {
    const out = runCommand('cat projects/logsage-ai', ctx).lines.join('\n');
    expect(out).toContain('LogSage AI');
    expect(out).toContain('https://github.com/x/logsage');
  });

  it('open github opens the profile link', () => {
    expect(runCommand('open github', ctx).effect).toEqual({ type: 'open', url: 'https://github.com/x' });
  });

  it('cd navigates to a section, unknown sections fail', () => {
    expect(runCommand('cd contact', ctx).effect).toEqual({ type: 'navigate', url: '/#contact' });
    expect(runCommand('cd nowhere', ctx).lines[0]).toContain('no such section');
  });

  it('curl only allows the portfolio API', () => {
    expect(runCommand('curl /api/v1/skills', ctx).effect).toEqual({ type: 'fetch', url: '/api/v1/skills' });
    expect(runCommand('curl https://evil.example/x', ctx).effect).toBeUndefined();
  });

  it('sudo hire hempreet goes to the contact form', () => {
    expect(runCommand('sudo hire hempreet', ctx).effect).toEqual({ type: 'navigate', url: '/#contact' });
  });

  it('unknown commands explain how to get help', () => {
    expect(runCommand('foo', ctx).lines[0]).toContain('command not found: foo');
  });

  it('tab-completes commands and arguments', () => {
    expect(complete('who', ctx).line).toBe('whoami ');
    expect(complete('open logs', ctx).line).toBe('open logsage-ai');
    expect(complete('c', ctx).options).toEqual(['cat', 'cd', 'curl', 'contact', 'clear']);
  });
});
