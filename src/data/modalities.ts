import type { ModalityMeta, Modality } from '../types';

export const MODALITIES: ModalityMeta[] = [
  { id: 'speech', title: 'Speech', blurb: 'Describe a picture aloud. We look at pace, pauses and fluency.', minutes: 2, accent: '#7f68fb' },
  { id: 'memory', title: 'Memory', blurb: 'Study a short word list, then recall as many words as you can.', minutes: 3, accent: '#3d8fff' },
  { id: 'drawing', title: 'Drawing', blurb: 'Draw a clock face. We look at stroke steadiness and layout.', minutes: 2, accent: '#16b3a6' },
  { id: 'reaction', title: 'Reaction', blurb: 'Tap as soon as the signal turns green. Five quick trials.', minutes: 1, accent: '#f59e0b' },
];

export const MODALITY_COLORS: Record<Modality | 'cdi', string> = {
  speech: '#7f68fb',
  memory: '#3d8fff',
  drawing: '#16b3a6',
  reaction: '#f59e0b',
  cdi: '#14122b',
};

export const modalityMeta = (m: Modality) => MODALITIES.find((x) => x.id === m)!;
