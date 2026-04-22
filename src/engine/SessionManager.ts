import type {
  DifficultyLevel,
  OddVisitorPuzzle,
  GardenObject,
  Puzzle,
  PuzzleResult,
  SessionPlan,
  SessionReward,
  SomethingMovedPuzzle,
  CountTheFlockPuzzle,
  TheBeesRoutePuzzle,
  TheNewRulePuzzle,
  ThePathPuzzle,
  TheRecipePuzzle,
  ShadowMatchPuzzle,
  WhoVisitedPuzzle,
  YesterdaysHarvestPuzzle,
} from '../types/game';
import { buildSessionPlan } from './PuzzleFactory';
import { getChangedObjects } from '../canvas/GardenRenderer';
import type { PlayerGarden } from '../types/game';
import { rewardFromDifficulty } from './GardenEvolution';

export class SessionManager {
  public session: SessionPlan;
  public puzzleIndex = 0;
  public completedPuzzles: Record<string, boolean> = {};
  public neighbourAnswers: string[] = [];
  private dayCount = 1;

  constructor(playerGarden: PlayerGarden) {
    this.dayCount = Math.max(1, playerGarden.dayStreak + 1);
    this.session = buildSessionPlan(playerGarden.dayStreak);
  }

  get hasPuzzlesLeft() {
    return this.puzzleIndex < this.session.puzzles.length;
  }

  get currentPuzzle(): Puzzle | null {
    return this.session.puzzles[this.puzzleIndex] ?? null;
  }

  getNextPuzzle(): Puzzle | null {
    const nextIndex = this.puzzleIndex + 1;
    return this.session.puzzles[nextIndex] ?? null;
  }

  completeSession(): SessionReward {
    const difficulty = this.deriveRewardDifficulty();
    return this.getSessionReward(this.dayCount, difficulty);
  }

  advance() {
    this.puzzleIndex += 1;
    return this.currentPuzzle;
  }

  getSessionReward(day: number, difficulty: DifficultyLevel = this.deriveRewardDifficulty()): SessionReward {
    const reward = rewardFromDifficulty(day, day, difficulty);
    return { day, label: `Day ${day}. Your plot is growing.`, rewardObject: reward };
  }

  deriveRewardDifficulty(): 1 | 2 | 3 | 4 {
    const highest = this.session.puzzles.reduce((max, puzzle) => Math.max(max, puzzle.difficulty), 1);
    return Math.min(4, Math.max(1, highest)) as 1 | 2 | 3 | 4;
  }

  submitAnswer(puzzle: Puzzle, answer: unknown, extra?: { answer?: number[] }): PuzzleResult {
    switch (puzzle.type) {
      case 'SOMETHING_MOVED':
        return gradeSomethingMoved(puzzle, answer as string[]);
      case 'WHO_VISITED':
        return gradeWhoVisited(puzzle, answer as string[]);
      case 'THE_PATH':
        return gradePath(puzzle, answer as string[]);
      case 'ODD_VISITOR':
        return gradeOddVisitor(puzzle, answer as string);
      case 'SHADOW_MATCH':
        return gradeShadowMatch(puzzle, answer as { [id: string]: string });
      case 'YESTERDAYS_HARVEST':
        return gradeHarvest(puzzle, answer as string[]);
      case 'THE_NEW_RULE':
        return gradeRuleSort(puzzle, answer as string[]);
      case 'COUNT_THE_FLOCK':
        return gradeCount(puzzle, Number(answer as number));
      case 'THE_RECIPE':
        return gradeRecipe(puzzle, answer as string[]);
      case 'THE_BEES_ROUTE':
        return gradeBeesRoute(puzzle, answer as string[]);
      default:
        return { solved: false, feedback: 'Unknown puzzle type' };
    }
  }

  markSolved(puzzleId: string) {
    this.completedPuzzles[puzzleId] = true;
  }
}

function exactMatch(actual: string[], expected: string[]) {
  if (actual.length !== expected.length) return false;
  return actual.every((id, index) => id === expected[index]);
}

function compareCounts(a: string[] | undefined, b: GardenObject[] | undefined) {
  if (!a || !b) return false;
  const expected = b.map((obj) => obj.id);
  return exactMatch(a, expected);
}

function gradeSomethingMoved(puzzle: SomethingMovedPuzzle, answer: string[]) {
  const setById = getChangedObjects(puzzle.sceneBefore, puzzle.sceneAfter).map((obj) => obj.id);
  const expected = new Set(puzzle.changedObjects.length ? puzzle.changedObjects : setById);
  const selected = new Set(answer);
  const solved = expected.size > 0 && expected.size === selected.size && [...expected].every((id) => selected.has(id));
  return {
    solved,
    feedback: solved ? 'You spotted the moved pieces.' : 'Look for things that changed position or appearance.',
  };
}

function gradeWhoVisited(puzzle: WhoVisitedPuzzle, answer: string[]) {
  const expected = new Set(puzzle.arrived);
  const selected = new Set(answer);
  const solved = expected.size > 0 && expected.size === selected.size && [...expected].every((id) => selected.has(id));
  return {
    solved,
    feedback: solved ? 'Exactly right—new neighbours in the garden.' : 'Check who appeared since yesterday.',
  };
}

function gradePath(puzzle: ThePathPuzzle, answer: string[]) {
  const solved = exactMatch(answer || [], puzzle.correctSequence);
  return {
    solved,
    feedback: solved ? 'Path found.' : 'Try that route again from the start.',
  };
}

function gradeOddVisitor(puzzle: OddVisitorPuzzle, answer: string) {
  const solved = answer === puzzle.oddObjectId;
  return {
    solved,
    feedback: solved ? 'Yes, that one did not belong.' : 'A subtle clue helped here—small differences.',
  };
}

function gradeShadowMatch(puzzle: ShadowMatchPuzzle, answer: { [id: string]: string }) {
  if (!answer) return { solved: false, feedback: 'Match each shadow to the right plant.' };
  const entries = Object.entries(answer);
  const solved = entries.length === puzzle.silhouettes.length && entries.every(([silhouette, match]) => silhouette === match);
  return {
    solved,
    feedback: solved ? 'Great shape recognition.' : 'Revisit shadow edges and the full profile.',
  };

}

function gradeHarvest(puzzle: YesterdaysHarvestPuzzle, answer: string[]) {
  const solved = compareCounts(answer, puzzle.correctSequence);
  return { solved, feedback: solved ? 'That harvest list came back.' : 'Keep the rhythm of the morning menu.' };
}

function gradeRuleSort(puzzle: TheNewRulePuzzle, answer: string[]) {
  const solved = exactMatch(answer, puzzle.correctSort);
  const ruleLabel = puzzle.rule;
  return { solved, feedback: solved ? `Sorted by ${ruleLabel.toLowerCase()} beautifully.` : 'Sort by the new rule you heard.' };
}

function gradeCount(puzzle: CountTheFlockPuzzle, answer: number) {
  return {
    solved: Number.isFinite(answer) && answer === puzzle.answer,
    feedback: Number.isFinite(answer) && answer === puzzle.answer ? 'Perfect count.' : 'Try reading the flock difference again.',
  };
}


function gradeRecipe(puzzle: TheRecipePuzzle, answer: string[]) {
  const expectedCounts = new Map<string, number>();
  for (const step of puzzle.recipe) {
    expectedCounts.set(step.plant, (expectedCounts.get(step.plant) || 0) + step.amount);
  }
  const selectedPlantCounts = new Map<string, number>();
  const lookupById = new Map(puzzle.gardenObjects.map((obj) => [obj.id, obj.variant]));
  for (const selectedId of answer) {
    const plant = lookupById.get(selectedId);
    if (!plant) continue;
    selectedPlantCounts.set(plant, (selectedPlantCounts.get(plant) || 0) + 1);
  }
  const solved = Array.from(expectedCounts.entries()).every(([plant, count]) => (selectedPlantCounts.get(plant) || 0) >= count);
  return {
    solved,
    feedback: solved ? 'Your basket came together well.' : 'Choose the plants and exact amounts.',
  };
}

function gradeBeesRoute(puzzle: TheBeesRoutePuzzle, answer: string[]) {
  const solved = exactMatch(answer || [], puzzle.route);
  return {
    solved,
    feedback: solved ? 'You remembered the bee route.' : 'Replay the bee path and tap the flowers again.',
  };
}
