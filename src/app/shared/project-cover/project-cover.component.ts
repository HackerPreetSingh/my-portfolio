import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Architecture } from '../../core/models';
import { ICONS, IconName } from '../icon.component';
import { techLogo } from '../tech/tech-icon.component';

const W = 640, H = 360, TILE = 64;
let uid = 0;
const KIND_ICON: Record<string, IconName> = {
  user: 'user', client: 'code', service: 'layers', gateway: 'shield', queue: 'send', db: 'database',
  external: 'globe', ai: 'sparkles', infra: 'cloud', observability: 'activity', legacy: 'briefcase',
};
/** Tile colour per kind, as a hue on top of the theme's accents. */
const KIND_TONE: Record<string, string> = {
  ai: 'var(--accent-2)', db: '#38bdf8', queue: '#f59e0b', external: 'var(--text-muted)',
  user: 'var(--text-muted)', infra: '#38bdf8',
};

interface Tile { id: string; x: number; y: number; icon: readonly string[]; tone: string; label: string; }

/**
 * Generated cover for a project without a screenshot: its architecture drawn as glowing tiles
 * and connectors (pure SVG, follows the theme), plus the logos of its main technologies.
 */
@Component({
  selector: 'app-project-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-cover.component.html',
  styleUrl: './project-cover.component.css',
})
export class ProjectCoverComponent {
  readonly architecture = input.required<Architecture>();
  readonly techStack = input<string[]>([]);
  /** Base hue for the background glow (varies per project). */
  readonly hue = input(172);

  protected readonly W = W;
  protected readonly H = H;
  protected readonly T = TILE;

  private readonly placed = computed(() => {
    const nodes = this.architecture().nodes;
    const maxX = Math.max(0, ...nodes.map(n => n.x));
    const maxY = Math.max(0, ...nodes.map(n => n.y));
    const colGap = maxX ? Math.min(150, (W - 150) / maxX) : 0;
    const rowGap = maxY ? Math.min(108, 180 / maxY) : 0;
    const x0 = (W - maxX * colGap) / 2, y0 = 168 - (maxY * rowGap) / 2;   // a little low: clear of the "Featured" badge
    const tiles: Tile[] = nodes.map(n => ({
      id: n.id, label: n.label,
      x: x0 + n.x * colGap, y: y0 + n.y * rowGap,
      icon: ICONS[KIND_ICON[n.kind ?? 'service'] ?? 'layers'],
      tone: KIND_TONE[n.kind ?? 'service'] ?? 'var(--accent)',
    }));
    return { tiles, byId: new Map(tiles.map(t => [t.id, t])) };
  });

  protected readonly tiles = computed(() => this.placed().tiles);

  /** Curved connectors between the facing sides of two tiles. */
  protected readonly wires = computed(() => {
    const { byId } = this.placed();
    const half = TILE / 2 + 4;
    return this.architecture().edges.flatMap(e => {
      const a = byId.get(e.from), b = byId.get(e.to);
      if (!a || !b) return [];
      const dx = b.x - a.x, dy = b.y - a.y;
      let d: string;
      if (Math.abs(dx) >= Math.abs(dy)) {
        const s = Math.sign(dx) || 1, x1 = a.x + s * half, x2 = b.x - s * half, k = Math.abs(x2 - x1) / 2;
        d = `M ${x1} ${a.y} C ${x1 + s * k} ${a.y}, ${x2 - s * k} ${b.y}, ${x2} ${b.y}`;
      } else {
        const s = Math.sign(dy) || 1, y1 = a.y + s * half, y2 = b.y - s * half, k = Math.abs(y2 - y1) / 2;
        d = `M ${a.x} ${y1} C ${a.x} ${y1 + s * k}, ${b.x} ${y2 - s * k}, ${b.x} ${y2}`;
      }
      return [{ key: `${e.from}>${e.to}`, d, dashed: !!e.dashed }];
    });
  });

  /** Up to five brand logos from the tech stack, for the strip along the bottom. */
  protected readonly logos = computed(() => this.techStack()
    .map(t => ({ name: t, logo: techLogo(t) }))
    .filter((l): l is { name: string; logo: Extract<ReturnType<typeof techLogo>, { kind: 'brand' }> } => l.logo?.kind === 'brand')
    .filter((l, i, all) => all.findIndex(o => o.logo.path === l.logo.path) === i)
    .slice(0, 5));

  protected readonly gid = `pc-${++uid}`;
}
