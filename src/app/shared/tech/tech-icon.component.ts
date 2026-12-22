import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ICONS, IconName } from '../icon.component';
import { TECH_ICONS } from './tech-icons.generated';
import { TECH_RULES } from './tech-rules';

export type TechLogo =
  | { kind: 'brand'; title: string; dark: string; light: string; path: string }
  | { kind: 'line'; paths: readonly string[] };

const RULES = TECH_RULES.map(([re, icon]) => [new RegExp(re, 'i'), icon] as const);
const cache = new Map<string, TechLogo | null>();

/** The logo for a technology name such as "Spring Boot 4" or "AWS (ECS, Lambda)", or null. */
export function techLogo(name: string): TechLogo | null {
  if (cache.has(name)) return cache.get(name)!;
  const icon = RULES.find(([re]) => re.test(name))?.[1];
  let logo: TechLogo | null = null;
  if (icon?.startsWith('si:')) {
    const hit = TECH_ICONS[icon.slice(3)];
    if (hit) logo = { kind: 'brand', title: hit[0], dark: hit[1], light: hit[2], path: hit[3] };
  } else if (icon && icon in ICONS) {
    logo = { kind: 'line', paths: ICONS[icon as IconName] };
  }
  cache.set(name, logo);
  return logo;
}

/**
 * Small technology logo for chips and skill lists: the brand mark from Simple Icons (CC0) in its
 * brand colour, or a neutral line icon. Renders nothing when there is no match.
 */
@Component({
  selector: 'app-tech-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tech-ico', 'aria-hidden': 'true', '[class.is-line]': 'logo()?.kind === "line"',
          '[style.--tc-d]': 'brand()?.dark', '[style.--tc-l]': 'brand()?.light', '[hidden]': '!logo()' },
  template: `
    @if (logo(); as l) {
      @if (l.kind === 'brand') {
        <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="currentColor" focusable="false"><path [attr.d]="l.path" /></svg>
      } @else {
        <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round" focusable="false">
          @for (d of l.paths; track $index) { <path [attr.d]="d" /> }
        </svg>
      }
    }
  `,
})
export class TechIconComponent {
  readonly name = input.required<string>();
  readonly size = input(14);
  protected readonly logo = computed(() => techLogo(this.name()));
  protected readonly brand = computed(() => { const l = this.logo(); return l?.kind === 'brand' ? l : null; });
}
