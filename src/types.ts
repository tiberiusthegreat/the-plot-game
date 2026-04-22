import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type ModuleType = 
  | 'orientation' 
  | 'movement' 
  | 'sensory' 
  | 'engagement' 
  | 'close';

export type EvidenceLabel = 
  | 'strong' 
  | 'promising' 
  | 'mixed' 
  | 'supportive_only' 
  | 'speculative';

export interface RoutineStep {
  id: string;
  type: ModuleType;
  title: string;
  description: string;
  duration?: number; // in seconds
  evidence: EvidenceLabel;
  content: any;
}

export interface DayPlan {
  time: string;
  activity: string;
  icon: string;
}

export interface PersonProfile {
  name: string;
  preferredLanguage: string;
  hearingSupport: boolean;
  visionSupport: boolean;
  favoriteMusic: string;
  orientationPeople: { name: string; relation: string; photoUrl: string }[];
}

export interface CaregiverProfile {
  name: string;
  email: string;
}

export interface SessionResult {
  date: string;
  startTime: string;
  endTime: string;
  completedSteps: string[];
  skippedSteps: string[];
  mood?: 'great' | 'good' | 'okay' | 'confused' | 'tired';
  notes?: string;
}

export type GamePhase = 'idle' | 'playing' | 'roundComplete' | 'complete';

export type GameRoundType = 'match' | 'food' | 'sequence';

export type FoodBucket = 'more' | 'less';

export interface MatchPair {
  id: string;
  label: string;
  emoji: string;
  pairKey: string;
}

export interface FoodCard {
  id: string;
  label: string;
  emoji: string;
  bucket: FoodBucket;
  hint: string;
}

export interface SequenceCard {
  id: string;
  label: string;
  emoji: string;
}

export interface GameRound {
  id: string;
  type: GameRoundType;
  title: string;
  instruction: string;
  summary: string;
}
