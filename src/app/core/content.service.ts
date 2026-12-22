import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import profileSnapshot from '../../content/profile.json';
import skillsSnapshot from '../../content/skills.json';
import educationSnapshot from '../../content/education.json';
import experienceSnapshot from '../../content/experience.json';
import projectsSnapshot from '../../content/projects.json';
import awardsSnapshot from '../../content/awards.json';
import certificationsSnapshot from '../../content/certifications.json';
import testimonialsSnapshot from '../../content/testimonials.json';
import metaSnapshot from '../../content/meta.json';

import { Achievement, Education, Experience, Profile, Project, Skill, Testimonial } from './models';
import { getDocument, listCollection } from './firestore-rest';
import { mergeCollection, mergeDocument, ordered } from './content-merge';
import { SECTIONS } from '../sections';

/**
 * Portfolio content.
 *
 * 1. Renders instantly from the snapshot bundled at build time (src/content/*.json):
 *    no spinners, no layout shift, works for search-engine prerendering.
 * 2. In the browser, refreshes from Firestore so edits made in the Firebase console or the
 *    admin tool show up without a redeploy, but only when Firestore's content version
 *    (meta/content) is the same or newer than the bundled one, so a fresh deploy is never
 *    overridden by older live data.
 * No localStorage cache: Firestore reads are cheap (Spark: 50k/day) and edits appear immediately.
 */
@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _profile = signal(profileSnapshot as Profile);
  private readonly _skills = signal(skillsSnapshot as Skill[]);
  private readonly _education = signal(educationSnapshot as Education[]);
  private readonly _experience = signal(experienceSnapshot as unknown as Experience[]);
  private readonly _projects = signal(projectsSnapshot as Project[]);
  private readonly _awards = signal(awardsSnapshot as Achievement[]);
  private readonly _certifications = signal(certificationsSnapshot as Achievement[]);
  private readonly _testimonials = signal(testimonialsSnapshot as Testimonial[]);

  readonly profile = this._profile.asReadonly();
  readonly skills = computed(() => ordered(this._skills()));
  readonly education = computed(() => ordered(this._education()));
  readonly experience = computed(() => ordered(this._experience()));
  readonly projects = computed(() => {
    const list = ordered(this._projects());
    return [...list.filter(p => p.featured), ...list.filter(p => !p.featured)];
  });
  readonly awards = computed(() => ordered(this._awards()));
  readonly certifications = computed(() => ordered(this._certifications()));
  readonly testimonials = computed(() => ordered(this._testimonials()));

  /** Sections that have data (empty sections are hidden, with their nav link). */
  readonly visibleSections = computed(() => {
    const counts: Record<string, number> = {
      about: 1,
      contact: 1,
      experience: this.experience().length,
      projects: this.projects().length,
      skills: this.skills().length,
      education: this.education().length,
      achievements: this.awards().length + this.certifications().length,
      testimonials: this.testimonials().length,
    };
    return SECTIONS.filter(s => (counts[s.id] ?? 0) > 0);
  });

  constructor() {
    if (this.isBrowser) this.refreshFromFirestore();
  }

  private refreshFromFirestore(): void {
    getDocument<{ version?: string }>('meta', 'content')
      .then(meta => {
        if ((meta?.version ?? '') >= metaSnapshot.version) this.loadLive();
        else console.info('[content] bundled content is newer than Firestore; using it.');
      })
      .catch(err => console.warn('[content] meta:', err));
  }

  private loadLive(): void {
    getDocument<Profile>('profile', 'main')
      .then(live => this.setIfChanged(this._profile, mergeDocument(this._profile(), live)))
      .catch(err => console.warn('[content] profile:', err));

    this.refresh('skills', this._skills);
    this.refresh('education', this._education);
    this.refresh('experience', this._experience);
    this.refresh('projects', this._projects);
    this.refresh('awards', this._awards);
    this.refresh('certifications', this._certifications);
    this.refresh('testimonials', this._testimonials);
  }

  /** Only touch the page when live data really differs (avoids re-rendering every section on each visit). */
  private setIfChanged<T>(target: ReturnType<typeof signal<T>>, next: T): void {
    if (JSON.stringify(next) !== JSON.stringify(target())) target.set(next);
  }

  private refresh<T extends { id: string }>(collection: string, target: ReturnType<typeof signal<T[]>>): void {
    listCollection<T>(collection)
      .then(live => this.setIfChanged(target, mergeCollection(target(), live)))
      .catch(err => console.warn(`[content] ${collection}:`, err));
  }
}
