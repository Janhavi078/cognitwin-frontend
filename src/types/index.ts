export type Modality = 'speech' | 'memory' | 'drawing' | 'reaction';
export type Role = 'patient' | 'clinician';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  age?: number;
  education?: string;
  language?: string;
  onboarded: boolean;
  demo?: boolean;
}

/** Derived, modality-specific measurements. Only these summary measures are kept, never raw media. */
export type SpeechFeatures = {
  wordsPerMin: number;
  pauseRatio: number;
  fillerCount: number;
  lexicalDiversity: number;
};
export type MemoryFeatures = {
  immediateRecall: number;
  wordsShown: number;
  intrusions: number;
  recallTimeSec: number;
};
export type DrawingFeatures = {
  strokeCount: number;
  steadiness: number;
  closureGap: number;
  symmetry: number;
};
export type ReactionFeatures = {
  meanMs: number;
  medianMs: number;
  variabilityMs: number;
  lapses: number;
};

/** Maps each modality to its own feature shape. */
export interface FeatureMap {
  speech: SpeechFeatures;
  memory: MemoryFeatures;
  drawing: DrawingFeatures;
  reaction: ReactionFeatures;
}

export type Features = FeatureMap[Modality];

/** A modality paired with the matching feature shape. Narrowing on `modality` narrows `features`. */
export type ModalityResult = { [M in Modality]: { modality: M; features: FeatureMap[M] } }[Modality];

interface AssessmentBase {
  id: string;
  patientId: string;
  date: string; // ISO
  /** Demonstration score 0-100. NOT a clinical score. */
  score: number;
  /** 'demo-calc' = local illustrative arithmetic; 'ai-engine' reserved for the future backend. */
  source: 'seed' | 'demo-calc' | 'ai-engine';
  durationSec?: number;
}

export type Assessment = AssessmentBase & ModalityResult;

export interface Patient {
  id: string;
  name: string;
  age: number;
  initials: string;
  lastAssessment: string;
  status: 'stable' | 'monitor' | 'review';
  note: string;
}

export interface TrendPoint {
  date: string;
  label: string;
  cdi: number;
  speech: number;
  memory: number;
  drawing: number;
  reaction: number;
}

export interface ModalityMeta {
  id: Modality;
  title: string;
  blurb: string;
  minutes: number;
  accent: string;
}
