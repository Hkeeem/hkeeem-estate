import { Flashcard } from '../types';

export type SRSRating = 'hard' | 'medium' | 'easy';

export interface SRSResult {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: string; // YYYY-MM-DD
  lastReviewedAt: string;
  status: 'new' | 'learning' | 'mastered';
}

/**
 * Calculates the next review date and parameters for a flashcard based on the SuperMemo SM-2 algorithm.
 */
export function calculateSRS(card: Flashcard, rating: SRSRating): SRSResult {
  const currentEase = card.easeFactor ?? 2.5;
  const currentInterval = card.interval ?? 0;
  const currentRepetitions = card.repetitions ?? 0;

  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  let newEase = currentEase;
  let newInterval = 1;
  let newRepetitions = currentRepetitions;
  let newStatus: 'new' | 'learning' | 'mastered' = 'learning';

  if (rating === 'hard') {
    // Hard: User struggled or forgot. Reset repetitions, decrease ease factor.
    newRepetitions = 0;
    newInterval = 1; // Review tomorrow
    newEase = Math.max(1.3, currentEase - 0.2);
    newStatus = 'learning';
  } else if (rating === 'medium') {
    // Medium / Good: Normal progress.
    if (currentRepetitions === 0) {
      newInterval = 1;
    } else if (currentRepetitions === 1) {
      newInterval = 6;
    } else {
      newInterval = Math.max(1, Math.round(currentInterval * currentEase));
    }
    newRepetitions = currentRepetitions + 1;
    newEase = Math.max(1.3, currentEase);
    newStatus = newRepetitions >= 3 ? 'mastered' : 'learning';
  } else if (rating === 'easy') {
    // Easy: User knows it well. Bonus interval and boost ease factor.
    if (currentRepetitions === 0) {
      newInterval = 3;
    } else if (currentRepetitions === 1) {
      newInterval = 10;
    } else {
      newInterval = Math.max(1, Math.round(currentInterval * currentEase * 1.3));
    }
    newRepetitions = currentRepetitions + 1;
    newEase = Math.min(3.0, currentEase + 0.15);
    newStatus = 'mastered';
  }

  // Calculate next review date by adding newInterval days to today
  const nextDate = new Date(today);
  nextDate.setDate(nextDate.getDate() + newInterval);
  const nextReviewDate = nextDate.toISOString().split('T')[0];

  return {
    easeFactor: Number(newEase.toFixed(2)),
    interval: newInterval,
    repetitions: newRepetitions,
    nextReviewDate,
    lastReviewedAt: todayStr,
    status: newStatus,
  };
}

/**
 * Helper to check if a card is due for review today or overdue.
 */
export function isCardDueForReview(card: Flashcard): boolean {
  if (!card.nextReviewDate) return true; // New cards never reviewed are due
  const todayStr = new Date().toISOString().split('T')[0];
  return card.nextReviewDate <= todayStr;
}

/**
 * Returns formatted readable string for when the next review is due in Arabic/English.
 */
export function getNextReviewLabel(intervalDays: number, isArabic = true): string {
  if (intervalDays <= 1) {
    return isArabic ? 'غداً (+1 يوم)' : 'Tomorrow (+1d)';
  }
  if (intervalDays === 2) {
    return isArabic ? 'بعد يومين (+2 يوم)' : 'In 2 days (+2d)';
  }
  if (intervalDays <= 10) {
    return isArabic ? `بعد ${intervalDays} أيام` : `In ${intervalDays} days`;
  }
  return isArabic ? `بعد ${intervalDays} يوماً` : `In ${intervalDays} days`;
}
