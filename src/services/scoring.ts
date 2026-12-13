/**
 * DEMO CALCULATIONS ONLY.
 * These are simple, transparent, local formulas used so the prototype can show
 * a result immediately. They are NOT the CogniTwin AI engine and NOT clinical scores.
 * In production, features are sent to the Spring Boot backend which calls the AI engine.
 */
import type { Assessment, Modality, ModalityResult, TrendPoint } from '../types';

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

export function demoScore(r: ModalityResult): number {
  switch (r.modality) {
    case 'speech': {
      const f = r.features;
      const pace = 100 - Math.abs(f.wordsPerMin - 130) * 0.8;
      const pauses = 100 - f.pauseRatio * 180;
      const fillers = 100 - f.fillerCount * 6;
      return Math.round(clamp(pace * 0.35 + pauses * 0.35 + fillers * 0.3));
    }
    case 'memory': {
      const f = r.features;
      const recall = (f.immediateRecall / Math.max(1, f.wordsShown)) * 100;
      return Math.round(clamp(recall - f.intrusions * 6));
    }
    case 'drawing': {
      const f = r.features;
      const s = f.steadiness * 100;
      const g = 100 - f.closureGap * 250;
      const sym = f.symmetry * 100;
      return Math.round(clamp(s * 0.4 + g * 0.3 + sym * 0.3));
    }
    case 'reaction': {
      const f = r.features;
      const speed = 100 - (f.meanMs - 220) * 0.28;
      const steady = 100 - f.variabilityMs * 0.6;
      const lapse = 100 - f.lapses * 15;
      return Math.round(clamp(speed * 0.5 + steady * 0.3 + lapse * 0.2));
    }
  }
}

export function latestPerModality(list: Assessment[]): Partial<Record<Modality, Assessment>> {
  const out: Partial<Record<Modality, Assessment>> = {};
  [...list]
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))
    .forEach((a) => (out[a.modality] = a));
  return out;
}

/** Illustrative composite: simple mean of the four modality scores. Not a validated index. */
export function demoCDI(scores: Partial<Record<Modality, number>>): number | null {
  const v = Object.values(scores).filter((x): x is number => typeof x === 'number');
  if (!v.length) return null;
  return Math.round(v.reduce((a, b) => a + b, 0) / v.length);
}

/** Group assessments into per-session trend points (carry the last known value forward). */
export function buildTrend(list: Assessment[]): TrendPoint[] {
  const sorted = [...list].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const last: Partial<Record<Modality, number>> = {};
  const points: TrendPoint[] = [];
  let currentDay = '';
  sorted.forEach((a) => {
    last[a.modality] = a.score;
    const day = a.date.slice(0, 10);
    const cdi = demoCDI(last);
    if (cdi === null) return;
    const pt: TrendPoint = {
      date: a.date,
      label: new Date(a.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
      cdi,
      speech: last.speech ?? 0,
      memory: last.memory ?? 0,
      drawing: last.drawing ?? 0,
      reaction: last.reaction ?? 0,
    };
    if (day === currentDay) points[points.length - 1] = pt;
    else points.push(pt);
    currentDay = day;
  });
  return points;
}

/** Baseline = mean of the first N sessions for the modality. */
export function baselineFor(list: Assessment[], m: Modality, n = 3): number | null {
  const mine = list.filter((a) => a.modality === m).sort((a, b) => +new Date(a.date) - +new Date(b.date)).slice(0, n);
  if (!mine.length) return null;
  return Math.round(mine.reduce((s, a) => s + a.score, 0) / mine.length);
}

export function describeDelta(delta: number): { label: string; tone: 'up' | 'down' | 'flat' } {
  if (delta >= 3) return { label: 'Above personal baseline', tone: 'up' };
  if (delta <= -3) return { label: 'Below personal baseline', tone: 'down' };
  return { label: 'Within personal baseline range', tone: 'flat' };
}
