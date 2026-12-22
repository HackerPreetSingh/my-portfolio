import { ArchEdge, ArchNode, Architecture } from '../../core/models';

export interface Box extends ArchNode { left: number; top: number; cx: number; cy: number; }
export interface Wire extends ArchEdge { d: string; mx: number; my: number; key: string; }
export interface Packet { d: string; dur: number; begin: number; label?: string; color: number; }
export interface Layout { width: number; height: number; nodeW: number; nodeH: number; boxes: Box[]; wires: Wire[]; packets: Packet[]; }

const NODE_H = 68;
const CELL_H = 124;
const PAD = 24;

interface Pt { x: number; y: number; }
interface Seg { p0: Pt; p1: Pt; p2: Pt; p3: Pt; }

/** Cubic connector between the facing sides of two boxes. */
function connect(a: Box, b: Box, nodeW: number): Seg {
  const dx = b.cx - a.cx, dy = b.cy - a.cy;
  if (Math.abs(dx) >= Math.abs(dy) * 1.1) {
    const s = Math.sign(dx) || 1;
    const p0 = { x: a.cx + s * nodeW / 2, y: a.cy }, p3 = { x: b.cx - s * nodeW / 2, y: b.cy };
    const k = Math.max(24, Math.abs(p3.x - p0.x) / 2);
    return { p0, p1: { x: p0.x + s * k, y: p0.y }, p2: { x: p3.x - s * k, y: p3.y }, p3 };
  }
  const s = Math.sign(dy) || 1;
  const p0 = { x: a.cx, y: a.cy + s * NODE_H / 2 }, p3 = { x: b.cx, y: b.cy - s * NODE_H / 2 };
  const k = Math.max(20, Math.abs(p3.y - p0.y) / 2);
  return { p0, p1: { x: p0.x, y: p0.y + s * k }, p2: { x: p3.x, y: p3.y - s * k }, p3 };
}

const r = (n: number) => Math.round(n * 10) / 10;
const curve = (s: Seg) => `C ${r(s.p1.x)} ${r(s.p1.y)}, ${r(s.p2.x)} ${r(s.p2.y)}, ${r(s.p3.x)} ${r(s.p3.y)}`;
const reverse = (s: Seg): Seg => ({ p0: s.p3, p1: s.p2, p2: s.p1, p3: s.p0 });

/** Box width that fits the longest label/sub-label in the diagram (15px label, 12px mono sub). */
function nodeWidth(nodes: ArchNode[]): number {
  const need = Math.max(...nodes.map(n => Math.max(n.label.length * 8.6, (n.sub ?? '').length * 7.3)));
  return Math.round(Math.min(310, Math.max(160, need + 74)));
}

/** Column gap wide enough for the longest label on a left-to-right connector. */
function columnGap(arch: Architecture): number {
  const pos = new Map(arch.nodes.map(n => [n.id, n]));
  const widest = Math.max(0, ...arch.edges.filter(e => e.label).map(e => {
    const a = pos.get(e.from), b = pos.get(e.to);
    const horizontal = a && b && Math.abs(b.x - a.x) >= Math.abs(b.y - a.y) * 1.1;
    return horizontal ? e.label!.length * 7.3 + 34 : 0;
  }));
  return Math.round(Math.min(210, Math.max(60, widest)));
}

export function layoutDiagram(arch: Architecture): Layout {
  const nodeW = nodeWidth(arch.nodes);
  const cellW = nodeW + columnGap(arch);
  const boxes: Box[] = arch.nodes.map(n => {
    const left = PAD + n.x * cellW, top = PAD + n.y * CELL_H;
    return { ...n, left, top, cx: left + nodeW / 2, cy: top + NODE_H / 2 };
  });
  const byId = new Map(boxes.map(b => [b.id, b]));
  const segs = new Map<string, Seg>();

  const wires: Wire[] = arch.edges.flatMap(e => {
    const a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b) return [];
    const s = connect(a, b, nodeW);
    segs.set(`${e.from}>${e.to}`, s);
    const mx = (s.p0.x + 3 * s.p1.x + 3 * s.p2.x + s.p3.x) / 8;
    const my = (s.p0.y + 3 * s.p1.y + 3 * s.p2.y + s.p3.y) / 8;
    return [{ ...e, d: `M ${r(s.p0.x)} ${r(s.p0.y)} ${curve(s)}`, mx, my, key: `${e.from}>${e.to}` }];
  });

  const packets: Packet[] = (arch.flows ?? []).flatMap((f, i) => {
    let d = '';
    let steps = 0;
    for (let k = 0; k < f.path.length - 1; k++) {
      const fwd = segs.get(`${f.path[k]}>${f.path[k + 1]}`);
      const back = segs.get(`${f.path[k + 1]}>${f.path[k]}`);
      const s = fwd ?? (back ? reverse(back) : null);
      if (!s) return [];               // a step without an edge: skip this flow
      d += `${d ? 'L' : 'M'} ${r(s.p0.x)} ${r(s.p0.y)} ${curve(s)} `;
      steps++;
    }
    return steps ? [{ d: d.trim(), dur: 1.15 * steps + 0.6, begin: i * 1.3, label: f.label, color: i % 3 }] : [];
  });

  const maxX = Math.max(0, ...arch.nodes.map(n => n.x));
  const maxY = Math.max(0, ...arch.nodes.map(n => n.y));
  return {
    width: Math.round(PAD * 2 + maxX * cellW + nodeW),
    height: Math.round(PAD * 2 + maxY * CELL_H + NODE_H),
    nodeW, nodeH: NODE_H, boxes, wires, packets,
  };
}
