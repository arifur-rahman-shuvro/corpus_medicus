/** Small scheduling rules, kept apart from the FSRS library so pages do not load it just to read. */
import type { Rating } from './assessment.ts';
import type { Confidence } from './mastery.ts';

export const clampRetention = (value: number): number => (Number.isFinite(value) ? Math.min(0.95, Math.max(0.8, value)) : 0.9);

export function ratingFor(score: number, confidence?: Confidence): Rating {
  if (score < 0.5) return 'again';
  if (score < 1) return 'hard';
  return confidence === 'high' ? 'easy' : 'good';
}
