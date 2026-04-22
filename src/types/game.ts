export type GameState =
  | 'MORNING_GREETING'
  | 'STUDY_GARDEN'
  | 'NIGHT_TRANSITION'
  | 'PUZZLE_INTRO'
  | 'PUZZLE_ACTIVE'
  | 'PUZZLE_RESULT'
  | 'SESSION_COMPLETE';

export type DifficultyLevel = 1 | 2 | 3 | 4;
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening';
export type WeatherOverlay = 'sunny' | 'overcast' | 'misty';
export type CreatureKind = 'bird' | 'bee' | 'butterfly';

export interface GardenObject {
  id: string;
  type:
    | 'flower'
    | 'pot'
    | 'tool'
    | 'stone'
    | 'bird'
    | 'bee'
    | 'butterfly'
    | 'plant'
    | 'person';
  x: number;
  y: number;
  variant: string;
  size: number;
  color: string;
  label?: string;
  detail?: string;
}

export interface GardenScene {
  objects: GardenObject[];
  season: Season;
  timeOfDay: TimeOfDay;
  weatherOverlay?: WeatherOverlay;
}

export interface PlayerGarden {
  dayStreak: number;
  totalDaysPlayed: number;
  lastPlayedDate: string;
  unlockedPlants: string[];
  unlockedCreatures: string[];
  currentSeason: Season;
  gardenLayout: GardenObject[];
}

export interface SomethingMovedPuzzle {
  type: 'SOMETHING_MOVED';
  sceneBefore: GardenScene;
  sceneAfter: GardenScene;
  changedObjects: string[];
  difficulty: DifficultyLevel;
}

export interface WhoVisitedPuzzle {
  type: 'WHO_VISITED';
  yesterdayCreatures: GardenObject[];
  todayCreatures: GardenObject[];
  departed: string[];
  arrived: string[];
  difficulty: DifficultyLevel;
}

export interface ThePathPuzzle {
  type: 'THE_PATH';
  correctSequence: string[];
  currentPositions: GardenObject[];
  difficulty: DifficultyLevel;
}

export interface OddVisitorPuzzle {
  type: 'ODD_VISITOR';
  scene: GardenScene;
  oddObjectId: string;
  difficulty: DifficultyLevel;
}

export interface ShadowMatchPuzzle {
  type: 'SHADOW_MATCH';
  silhouettes: string[];
  options: GardenObject[];
  difficulty: DifficultyLevel;
}

export interface YesterdaysHarvestPuzzle {
  type: 'YESTERDAYS_HARVEST';
  correctSequence: GardenObject[];
  gardenObjects: GardenObject[];
  difficulty: DifficultyLevel;
}

export interface TheNewRulePuzzle {
  type: 'THE_NEW_RULE';
  rule: 'COLOR' | 'HEIGHT' | 'FLOWERING' | 'SEASON';
  secondaryRule?: 'COLOR' | 'HEIGHT' | 'FLOWERING' | 'SEASON';
  switchAfter?: number;
  objects: GardenObject[];
  correctSort: string[];
  difficulty: DifficultyLevel;
}

export interface CountTheFlockPuzzle {
  type: 'COUNT_THE_FLOCK';
  yesterdayCount: number;
  todayCount: number;
  answer: number;
  difficulty: DifficultyLevel;
}

export interface TheRecipePuzzle {
  type: 'THE_RECIPE';
  recipe: { plant: string; amount: number }[];
  gardenObjects: GardenObject[];
  recipeName: string;
  difficulty: DifficultyLevel;
}

export interface TheBeesRoutePuzzle {
  type: 'THE_BEES_ROUTE';
  route: string[];
  flowers: GardenObject[];
  beeSpeed: number;
  trailDuration: number;
  difficulty: DifficultyLevel;
}

export interface RecallQuestion {
  prompt: string;
  options: string[];
  correct: string;
}

export interface TheNeighbourPuzzle {
  type: 'THE_NEIGHBOUR';
  neighbour: GardenObject;
  distractorFaces: GardenObject[];
  recallQuestions: RecallQuestion[];
  difficulty: DifficultyLevel;
}

export type Puzzle =
  | SomethingMovedPuzzle
  | WhoVisitedPuzzle
  | ThePathPuzzle
  | OddVisitorPuzzle
  | ShadowMatchPuzzle
  | YesterdaysHarvestPuzzle
  | TheNewRulePuzzle
  | CountTheFlockPuzzle
  | TheRecipePuzzle
  | TheBeesRoutePuzzle
  | TheNeighbourPuzzle;

export interface SessionPlan {
  puzzles: Puzzle[];
  neighbourPuzzle?: TheNeighbourPuzzle;
  studyScene: GardenScene;
  changedScene: GardenScene;
}

export interface PuzzleResult {
  solved: boolean;
  feedback: string;
}

export interface SessionReward {
  day: number;
  label: string;
  rewardObject: GardenObject;
}
