/** Spaced repetition with FSRS. Stored times are numbers so that backups round-trip exactly. */
import { DefaultScheduler, FSRSVersion, Rating as Grade } from 'ts-fsrs';
import type { Rating } from './assessment.ts';
import { clampRetention } from './rating.ts';

const MODEL = 'FSRS-7';
/** Stored with every review. */
export const ALGORITHM = `${MODEL}, ts-fsrs ${FSRSVersion}`;
export interface Schedule {
  dueAt: number;
  lastReviewAt: number | null;
  stability: number;
  stabilityFast: number;
  difficulty: number;
  state: number;
  scheduleStatus: string;
  cardId: string;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep: number;
}

const grades = { again: Grade.Again, hard: Grade.Hard, good: Grade.Good, easy: Grade.Easy } as const;

export async function scheduler(retention = 0.9) {
  const inner = await DefaultScheduler({ version: MODEL, desiredRetention: clampRetention(retention), enableFuzz: false });
  type Card = ReturnType<typeof inner.newCard>;
  const store = (card: Card): Schedule =>
    ({ ...card, dueAt: card.dueAt.getTime(), lastReviewAt: card.lastReviewAt?.getTime() ?? null }) as unknown as Schedule;
  const revive = (s: Schedule): Card =>
    ({ ...s, dueAt: new Date(s.dueAt), lastReviewAt: s.lastReviewAt === null ? null : new Date(s.lastReviewAt) }) as unknown as Card;
  return {
    newCard: (now: number): Schedule => store(inner.newCard({ now: new Date(now) })),
    review: (schedule: Schedule, rating: Rating, now: number): Schedule =>
      store(inner.review({ card: revive(schedule), grade: grades[rating], now: new Date(now) }).card),
  };
}
