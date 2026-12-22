/** Content models. Each maps 1:1 to a Firestore collection and to src/content/<collection>.json. */

interface Ordered {
  id: string;
  displayOrder: number;
  /** Set to false to hide an item without deleting it. */
  visible?: boolean;
}

export type SocialPlatform = 'linkedin' | 'github' | 'instagram' | 'facebook' | 'x' | 'email' | 'website';

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  url: string;
}

/** Firestore: profile/main */
export interface Profile {
  id: string;
  name: string;
  headline: string;
  /** Rotating titles in the hero. */
  roles: string[];
  tagline: string;
  aboutTextQuestion: string;
  aboutTextAnswer: string;
  resumeLink: string;
  profileImageUrl: string;
  email?: string;
  location?: string;
  openToWork?: boolean;
  socials: SocialLink[];
  /** "By the numbers" strip: one entry per line, "value | label", e.g. "200K+ | order updates per month". */
  impact?: string[];
}

export interface Skill extends Ordered {
  name: string;
  category?: string;
  /** Kept for reference; not displayed. */
  percentage?: number;
}

export interface Education extends Ordered {
  title: string;
  course?: string;
  institution: string;
  score: string;
  /** e.g. "Percentage", "CGPA". Defaults to "Score". */
  scoreLabel?: string;
  year?: string;
  details?: string;
  imageUrl: string;
  website?: string;
}

/** A box in an architecture diagram. x/y are grid positions (columns/rows; decimals allowed). */
export interface ArchNode {
  id: string;
  label: string;
  sub?: string;
  kind?: 'user' | 'client' | 'service' | 'gateway' | 'queue' | 'db' | 'external' | 'ai' | 'infra' | 'observability' | 'legacy';
  x: number;
  y: number;
  /** Shown when the box is hovered / tapped. */
  note?: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

/** Interactive diagram data (also editable in the admin as JSON). */
export interface Architecture {
  caption?: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
  /** Animated request paths: node ids in order (each step must be an edge). */
  flows?: { path: string[]; label?: string }[];
}

interface CaseStudyFields {
  /** One or two sentences: the problem / context. */
  challenge?: string;
  /** Outcomes, ideally with numbers. */
  results?: string[];
  architecture?: Architecture;
}

export interface Experience extends Ordered, CaseStudyFields {
  company: string;
  role: string;
  employmentType: string;
  /** "YYYY-MM" */
  startDate: string;
  /** "YYYY-MM", or null/empty while it is the current job. */
  endDate?: string | null;
  location?: string;
  logoUrl: string;
  companyUrl?: string;
  project?: string;
  highlights: string[];
  techStack: string[];
}

export interface Project extends Ordered, CaseStudyFields {
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  imageUrl: string;
  repoUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface Testimonial extends Ordered {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  /** e.g. "Managed Hempreet at Infosys" */
  relationship?: string;
  avatarUrl?: string;
  linkedinUrl?: string;
}

export interface Achievement extends Ordered {
  title: string;
  issuer: string;
  year: string;
  description?: string;
  credentialUrl?: string;
}
