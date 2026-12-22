import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild
} from '@angular/core';
import { Architecture } from '../../core/models';
import { ICONS } from '../icon.component';
import { layoutDiagram } from './diagram-layout';

const KIND_ICON: Record<string, keyof typeof ICONS> = {
  user: 'user', client: 'code', service: 'layers', gateway: 'shield', queue: 'send', db: 'database',
  external: 'globe', ai: 'sparkles', infra: 'cloud', observability: 'activity', legacy: 'briefcase',
};
const KIND_LABEL: Record<string, string> = {
  user: 'People', client: 'App / UI', service: 'Service', gateway: 'Security', queue: 'Messaging', db: 'Data',
  external: 'External system', ai: 'AI / LLM', infra: 'Infrastructure', observability: 'Observability', legacy: 'Legacy',
};

let uid = 0;

/**
 * Interactive architecture diagram (pure SVG, themed with CSS variables).
 * Hover / tap / focus a box to highlight its connections and read what it does.
 * Animated packets follow the request flows; they pause off screen and with reduced motion.
 */
@Component({
  selector: 'app-architecture-diagram',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './architecture-diagram.component.html',
  styleUrl: './architecture-diagram.component.css',
})
export class ArchitectureDiagramComponent {
  readonly architecture = input.required<Architecture>();
  /** Accessible name, e.g. "Architecture of LogSage AI". */
  readonly title = input('Architecture diagram');
  /** Smaller version (no legend / notes) for cards. */
  readonly compact = input(false);

  protected readonly id = `arch-${++uid}`;
  protected readonly layout = computed(() => layoutDiagram(this.architecture()));
  protected readonly active = signal<string | null>(null);
  protected readonly motion = signal(false);

  protected readonly activeNode = computed(() => this.layout().boxes.find(b => b.id === this.active()) ?? null);
  protected readonly linked = computed(() => {
    const a = this.active();
    if (!a) return null;
    const ids = new Set([a]);
    for (const e of this.architecture().edges) {
      if (e.from === a) ids.add(e.to);
      if (e.to === a) ids.add(e.from);
    }
    return ids;
  });
  protected readonly kinds = computed(() =>
    [...new Set(this.architecture().nodes.map(n => n.kind ?? 'service'))].map(k => ({ kind: k, label: KIND_LABEL[k] ?? k })));
  protected readonly flowText = computed(() => {
    const names = new Map(this.architecture().nodes.map(n => [n.id, n.label]));
    return (this.architecture().flows ?? []).map(f => `${f.label ? f.label + ': ' : ''}${f.path.map(p => names.get(p) ?? p).join(' → ')}`);
  });

  private readonly svg = viewChild<ElementRef<SVGSVGElement>>('svg');

  constructor() {
    const destroyRef = inject(DestroyRef);
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    afterNextRender(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.motion.set(true);
      if (!('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver(([e]) => {
        const el = this.svg()?.nativeElement;
        if (!el) return;
        e.isIntersecting ? el.unpauseAnimations() : el.pauseAnimations();
      });
      io.observe(host);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  protected icon(kind: string | undefined): readonly string[] {
    return ICONS[KIND_ICON[kind ?? 'service'] ?? 'layers'];
  }

  protected isDim(id: string): boolean {
    const l = this.linked();
    return !!l && !l.has(id);
  }

  protected isHot(from: string, to: string): boolean {
    const a = this.active();
    return !!a && (from === a || to === a);
  }

  protected toggle(id: string): void {
    this.active.set(this.active() === id ? null : id);
  }
}
