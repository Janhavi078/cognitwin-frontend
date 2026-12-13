import type { Features } from '../types';

/** Typed label/value view of a modality's feature object (every feature value is a number). */
export function featureEntries(f: Features): [string, number][] {
  return Object.entries<number>(f);
}
