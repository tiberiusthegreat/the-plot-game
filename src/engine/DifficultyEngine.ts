import type { DifficultyLevel } from '../types/game';

export function difficultyForRound(streak: number, roundNumber: number): DifficultyLevel {
  if (streak <= 7) {
    return (roundNumber % 2 ? 1 : 2) as DifficultyLevel;
  }
  if (streak <= 20) {
    return (Math.min(3, Math.max(1, roundNumber))) as DifficultyLevel;
  }
  if (roundNumber <= 2) return (Math.min(3, roundNumber) as DifficultyLevel);
  return 4 as DifficultyLevel;
}
