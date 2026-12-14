export interface ExperimentMeta {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  route: string;
  yearRange: string;
  unitCount: string;
  accent: string;
  tags: string[];
  published: boolean;
}

export const EXPERIMENTS: ExperimentMeta[] = [
  {
    slug: 'light-systems',
    index: '01',
    title: 'LIGHT SYSTEMS',
    subtitle: '2026 Liquid Glass & Archival Daylight Color Templates',
    route: '/experiments/light-systems',
    yearRange: '1958 — 2026',
    unitCount: '08 Systems + Custom',
    accent: '#D94E1F',
    tags: ['APCA Lc', 'OKLCH', 'Liquid Glass', 'Spatial Audio'],
    published: true,
  },
  {
    slug: 'loading-evolution',
    index: '02',
    title: 'THE EVOLUTION OF WAITING',
    subtitle: 'Loading UI States from NCSA Mosaic to Spatial Glass',
    route: '/experiments/loading-evolution',
    yearRange: '1993 — 2026',
    unitCount: '15 Eras · S-Curve',
    accent: '#1B5299',
    tags: ['Odometer', 'S-Curve', 'Web Audio Foley'],
    published: false,
  },
  {
    slug: 'web-template-1',
    index: '03',
    title: 'SPINE FINTECH LANDING PAGE',
    subtitle: 'A responsive AI investing product website template',
    route: '/web-template-1',
    yearRange: '2026 · Responsive',
    unitCount: '10 Sections',
    accent: '#3168EE',
    tags: ['Landing Page', 'Fintech', 'Pricing', 'Responsive'],
    published: true,
  },
];
