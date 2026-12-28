import { AgeBand, AgeBandId, DevelopmentDomain } from '../types/models';

export const DOMAIN_META: Record<
  DevelopmentDomain,
  { label: string; shortLabel: string; color: string; icon: string }
> = {
  physical: {
    label: 'Physical Development',
    shortLabel: 'Physical',
    color: '#2C8A6E', // Mint deep
    icon: 'walk-outline',
  },
  cognitive: {
    label: 'Cognitive Development',
    shortLabel: 'Cognitive',
    color: '#2B79B8', // Sky Blue deep
    icon: 'bulb-outline',
  },
  language: {
    label: 'Language & Communication',
    shortLabel: 'Language',
    color: '#6B57B8', // Lavender deep
    icon: 'chatbubble-ellipses-outline',
  },
  social: {
    label: 'Social Development',
    shortLabel: 'Social',
    color: '#C96A3B', // Peach deep
    icon: 'people-outline',
  },
  emotional: {
    label: 'Emotional Development',
    shortLabel: 'Emotional',
    color: '#B85D82', // Soft rose accent
    icon: 'heart-outline',
  },
};

export const ALL_DOMAINS: DevelopmentDomain[] = [
  'physical',
  'cognitive',
  'language',
  'social',
  'emotional',
];

export const AGE_BANDS: AgeBand[] = [
  { id: '0-3m', label: '0–3 mos', minMonths: 0, maxMonths: 3, summary: 'Sensory awakening and bonding' },
  { id: '3-6m', label: '3–6 mos', minMonths: 3, maxMonths: 6, summary: 'Rolling, reaching, and cooing' },
  { id: '6-9m', label: '6–9 mos', minMonths: 6, maxMonths: 9, summary: 'Sitting up and babbling' },
  { id: '9-12m', label: '9–12 mos', minMonths: 9, maxMonths: 12, summary: 'Crawling, gestures, first words' },
  { id: '12-18m', label: '12–18 mos', minMonths: 12, maxMonths: 18, summary: 'First steps and curiosity' },
  { id: '18-24m', label: '18–24 mos', minMonths: 18, maxMonths: 24, summary: 'Two-word phrases and pretend play' },
  { id: '2-3y', label: '2–3 yrs', minMonths: 24, maxMonths: 36, summary: 'Independence and imagination' },
  { id: '3-4y', label: '3–4 yrs', minMonths: 36, maxMonths: 48, summary: 'Storytelling and cooperative play' },
  { id: '4-5y', label: '4–5 yrs', minMonths: 48, maxMonths: 60, summary: 'School readiness and empathy' },
];

export function calculateAgeInMonths(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return 0;
  const now = new Date();
  const months =
    (now.getFullYear() - dob.getFullYear()) * 12 +
    (now.getMonth() - dob.getMonth());
  return Math.max(0, months);
}

export function getAgeBandForMonths(months: number): AgeBand {
  const found = AGE_BANDS.find(
    (band) => months >= band.minMonths && months < band.maxMonths
  );
  return found ?? AGE_BANDS[AGE_BANDS.length - 1];
}

export function getAgeBandById(id: AgeBandId): AgeBand {
  return AGE_BANDS.find((band) => band.id === id) ?? AGE_BANDS[0];
}

export function formatAgeLabel(dateOfBirth: string): string {
  const months = calculateAgeInMonths(dateOfBirth);
  if (months < 12) return `${months} mo${months === 1 ? '' : 's'}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (rem === 0) return `${years} yr${years === 1 ? '' : 's'}`;
  return `${years}y ${rem}m`;
}
