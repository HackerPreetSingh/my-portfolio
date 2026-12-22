import { techLogo } from './tech-icon.component';

describe('techLogo', () => {
  const title = (name: string) => { const l = techLogo(name); return l?.kind === 'brand' ? l.title : l?.kind ?? null; };

  it('picks the specific brand before the general one', () => {
    expect(title('Spring Boot 4')).toBe('Spring Boot');
    expect(title('Spring Security')).toBe('Spring Security');
    expect(title('Spring AI 2.0')).toBe('Spring');
    expect(title('GitHub Actions')).toBe('GitHub Actions');
    expect(title('GitHub Copilot')).toBe('GitHub Copilot');
  });

  it('does not confuse Java with JavaScript', () => {
    expect(title('Java 21/25')).toBe('OpenJDK');
    expect(title('JavaScript')).toBe('JavaScript');
  });

  it('reads names with versions and brackets', () => {
    expect(title('Google Cloud (GKE)')).toBe('Google Cloud');
    expect(title('GCP (GKE)')).toBe('Google Cloud');
    expect(title('Llama 3 (Ollama)')).toBe('Ollama');
    expect(title('Next.js 15')).toBe('Next.js');
  });

  it('falls back to a neutral icon for brands Simple Icons does not carry', () => {
    expect(title('AWS (ECS, Lambda, SQS, S3)')).toBe('line');
    expect(title('Amazon DynamoDB')).toBe('line');
  });

  it('returns null when nothing matches', () => {
    expect(techLogo('Basket weaving')).toBeNull();
  });

  it('has a readable colour for each theme', () => {
    const l = techLogo('Apache Kafka');
    expect(l?.kind).toBe('brand');
    if (l?.kind === 'brand') {
      expect(l.dark).toMatch(/^#[0-9A-F]{6}$/);
      expect(l.light).toMatch(/^#[0-9A-F]{6}$/);
      expect(l.dark).not.toBe(l.light);
    }
  });
});
