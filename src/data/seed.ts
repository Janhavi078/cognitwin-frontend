import type { Assessment, Modality, ModalityResult, Patient } from '../types';

/** Small deterministic PRNG so demo data is identical on every load. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

interface Profile {
  base: Record<Modality, number>;
  /** points per month; negative = gradual decline */
  drift: Record<Modality, number>;
  noise: number;
}

/** Builds a modality with the exact feature shape for that modality. */
function featuresFor(m: Modality, score: number, r: () => number): ModalityResult {
  const q = score / 100;
  switch (m) {
    case 'speech':
      return {
        modality: 'speech',
        features: {
          wordsPerMin: Math.round(95 + q * 65 + r() * 6),
          pauseRatio: +(0.34 - q * 0.22 + r() * 0.02).toFixed(2),
          fillerCount: Math.max(0, Math.round(9 - q * 8 + r() * 2)),
          lexicalDiversity: +(0.4 + q * 0.3 + r() * 0.02).toFixed(2),
        },
      };
    case 'memory':
      return {
        modality: 'memory',
        features: {
          immediateRecall: Math.max(1, Math.round(2 + q * 6 + r())),
          wordsShown: 8,
          intrusions: Math.round((1 - q) * 2 + r()),
          recallTimeSec: Math.round(60 - q * 20 + r() * 4),
        },
      };
    case 'drawing':
      return {
        modality: 'drawing',
        features: {
          strokeCount: Math.round(10 + r() * 4),
          steadiness: +(0.5 + q * 0.45 + r() * 0.02).toFixed(2),
          closureGap: +(0.22 - q * 0.18 + r() * 0.02).toFixed(2),
          symmetry: +(0.55 + q * 0.4).toFixed(2),
        },
      };
    case 'reaction':
      return {
        modality: 'reaction',
        features: {
          meanMs: Math.round(520 - q * 250 + r() * 20),
          medianMs: Math.round(500 - q * 245 + r() * 15),
          variabilityMs: Math.round(120 - q * 80 + r() * 8),
          lapses: Math.round((1 - q) * 2),
        },
      };
  }
}

function buildHistory(patientId: string, p: Profile, seed: number, count = 12): Assessment[] {
  const r = rng(seed);
  const out: Assessment[] = [];
  const now = new Date();
  const mods: Modality[] = ['speech', 'memory', 'drawing', 'reaction'];
  for (let i = 0; i < count; i++) {
    const monthsAgo = count - 1 - i;
    const d = new Date(now);
    d.setDate(d.getDate() - monthsAgo * 14); // fortnightly sessions
    mods.forEach((m, mi) => {
      const when = new Date(d);
      when.setMinutes(when.getMinutes() + mi * 6);
      const score = clamp(p.base[m] + p.drift[m] * (i / 2) + (r() - 0.5) * p.noise);
      out.push({
        id: `${patientId}-${i}-${m}`,
        patientId,
        date: when.toISOString(),
        score: Math.round(score),
        ...featuresFor(m, score, r),
        source: 'seed',
        durationSec: 45 + Math.round(r() * 90),
      });
    });
  }
  return out;
}

export const PATIENTS: Patient[] = [
  { id: 'p-demo', name: 'Asha Verma', age: 64, initials: 'AV', lastAssessment: '', status: 'stable', note: 'Consistent with personal baseline. No notable shifts across modalities.' },
  { id: 'p-2', name: 'Rohan Mehta', age: 71, initials: 'RM', lastAssessment: '', status: 'monitor', note: 'Gradual reduction in memory recall and slower reaction times over recent sessions. Worth continued observation.' },
  { id: 'p-3', name: 'Meera Iyer', age: 58, initials: 'MI', lastAssessment: '', status: 'stable', note: 'Stable performance. Minor day-to-day variability in reaction time.' },
  { id: 'p-4', name: 'Arjun Nair', age: 76, initials: 'AN', lastAssessment: '', status: 'review', note: 'Several consecutive sessions below personal baseline in speech fluency and drawing steadiness. Suggest clinician follow-up conversation.' },
  { id: 'p-5', name: 'Kavita Rao', age: 67, initials: 'KR', lastAssessment: '', status: 'stable', note: 'Slight improvement in memory tasks since baseline; likely practice effect.' },
];

const profiles: Record<string, Profile> = {
  'p-demo': { base: { speech: 82, memory: 78, drawing: 80, reaction: 76 }, drift: { speech: -0.2, memory: -0.5, drawing: 0, reaction: -0.4 }, noise: 7 },
  'p-2': { base: { speech: 76, memory: 74, drawing: 72, reaction: 70 }, drift: { speech: -0.8, memory: -2.2, drawing: -0.9, reaction: -1.8 }, noise: 6 },
  'p-3': { base: { speech: 85, memory: 83, drawing: 81, reaction: 84 }, drift: { speech: 0, memory: 0.1, drawing: -0.1, reaction: -0.2 }, noise: 8 },
  'p-4': { base: { speech: 74, memory: 70, drawing: 73, reaction: 68 }, drift: { speech: -2.4, memory: -1.5, drawing: -2.0, reaction: -1.2 }, noise: 5 },
  'p-5': { base: { speech: 77, memory: 66, drawing: 75, reaction: 72 }, drift: { speech: 0.2, memory: 1.6, drawing: 0.3, reaction: 0.1 }, noise: 6 },
};

export function seedAssessments(): Assessment[] {
  const all: Assessment[] = [];
  Object.entries(profiles).forEach(([id, p], i) => all.push(...buildHistory(id, p, 1000 + i * 77)));
  return all.sort((a, b) => +new Date(a.date) - +new Date(b.date));
}

export function patientsWithLatest(assessments: Assessment[]): Patient[] {
  return PATIENTS.map((p) => {
    const mine = assessments.filter((a) => a.patientId === p.id);
    const last = mine.length ? mine[mine.length - 1].date : '';
    return { ...p, lastAssessment: last };
  });
}
