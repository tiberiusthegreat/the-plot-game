import { create } from 'zustand';
import type {
  GameState,
  Puzzle,
  SessionPlan,
  SessionReward,
  TheNeighbourPuzzle,
} from '../types/game';
import { SessionManager } from '../engine/SessionManager';
import { usePlayerStore } from './usePlayerStore';

interface GameFlowState {
  gameState: GameState | 'IDLE';
  sessionManager: SessionManager | null;
  sessionPlan: SessionPlan | null;
  activePuzzle: Puzzle | null;
  neighbourPuzzle: TheNeighbourPuzzle | null;
  puzzleResultMessage: string;
  puzzleResultSolved: boolean;
  neighbourStartSeen: boolean;
  neighbourRecallStep: number;
  completedReward: SessionReward | null;
  hasStarted: boolean;
  initSession: () => void;
  beginStudy: () => void;
  markNeighbourSeen: () => void;
  beginNightTransition: () => void;
  beginPuzzleIntro: () => void;
  beginPuzzleActive: () => void;
  submitPuzzle: (answer: unknown) => void;
  submitNeighbourAnswer: (answer: string) => void;
  advanceAfterResult: () => void;
  continueAfterComplete: () => void;
}

function completeSessionForCurrentPlayer(sessionManager: SessionManager | null): SessionReward | null {
  if (!sessionManager) return null;
  const reward = sessionManager.completeSession();
  usePlayerStore.getState().completeSession(sessionManager.deriveRewardDifficulty());
  return reward;
}

export const useGameStore = create<GameFlowState>()((set, get) => ({
  gameState: 'IDLE',
  sessionManager: null,
  sessionPlan: null,
  activePuzzle: null,
  neighbourPuzzle: null,
  puzzleResultMessage: '',
  puzzleResultSolved: false,
  neighbourStartSeen: false,
  neighbourRecallStep: 0,
  completedReward: null,
  hasStarted: false,

  initSession: () => {
    if (!usePlayerStore.getState().hasSessionAvailable()) {
      set({
        hasStarted: false,
        gameState: 'IDLE',
        sessionManager: null,
        sessionPlan: null,
        activePuzzle: null,
        neighbourPuzzle: null,
        puzzleResultMessage: 'You already completed your plot today. Come back tomorrow.',
        puzzleResultSolved: true,
      });
      return;
    }

    const playerGarden = usePlayerStore.getState().playerGarden;
    const manager = new SessionManager(playerGarden);
    const sessionPlan = manager.session;
    const firstPuzzle = manager.currentPuzzle;
    set({
      hasStarted: true,
      gameState: 'MORNING_GREETING',
      sessionManager: manager,
      sessionPlan,
      activePuzzle: firstPuzzle,
      neighbourPuzzle: sessionPlan.neighbourPuzzle ?? null,
      puzzleResultMessage: '',
      puzzleResultSolved: false,
      neighbourStartSeen: false,
      neighbourRecallStep: 0,
      completedReward: null,
    });
  },

  beginStudy: () => {
    set({
      gameState: 'STUDY_GARDEN',
      puzzleResultMessage: '',
    });
  },

  markNeighbourSeen: () => {
    set({ neighbourStartSeen: true });
  },

  beginNightTransition: () => {
    const state = get();
    if (!state.sessionManager || state.gameState !== 'STUDY_GARDEN') return;
    set({
      gameState: 'NIGHT_TRANSITION',
      puzzleResultMessage: '',
    });
  },

  beginPuzzleIntro: () => {
    const state = get();
    const puzzle = state.sessionManager?.currentPuzzle ?? state.activePuzzle;
    if (!puzzle) return;
    set({
      gameState: 'PUZZLE_INTRO',
      activePuzzle: puzzle,
      puzzleResultMessage: '',
      puzzleResultSolved: false,
    });
  },

  beginPuzzleActive: () => {
    const state = get();
    const nextPuzzle = state.sessionManager?.currentPuzzle;
    if (state.activePuzzle) {
      set({
        gameState: 'PUZZLE_ACTIVE',
        puzzleResultMessage: '',
      });
      return;
    }
    if (!nextPuzzle) return;
    set({
      activePuzzle: nextPuzzle,
      gameState: 'PUZZLE_ACTIVE',
      puzzleResultMessage: '',
    });
  },

  submitPuzzle: (answer) => {
    const state = get();
    const manager = state.sessionManager;
    const puzzle = state.activePuzzle;
    if (!manager || !puzzle) return;

    const result = manager.submitAnswer(puzzle, answer);
    if (result.solved) {
      manager.markSolved(puzzle.type);
    }
    set({
      puzzleResultMessage: result.feedback,
      puzzleResultSolved: result.solved,
      gameState: 'PUZZLE_RESULT',
    });
  },

  submitNeighbourAnswer: (answer) => {
    const state = get();
    const neighbourPuzzle = state.neighbourPuzzle;
    if (!neighbourPuzzle) return;

    const question = neighbourPuzzle.recallQuestions[state.neighbourRecallStep];
    if (!question) return;

    const solved = answer === question.correct;
    const message = solved ? 'Yes, you remembered that moment.' : 'Keep going, you are doing great.';
    const nextStep = state.neighbourRecallStep + 1;
    const remaining = neighbourPuzzle.recallQuestions.length - nextStep;

    if (remaining <= 0) {
      const reward = completeSessionForCurrentPlayer(state.sessionManager);
      set({
        puzzleResultMessage: message,
        puzzleResultSolved: solved,
        gameState: 'SESSION_COMPLETE',
        completedReward: reward,
        activePuzzle: null,
      });
      return;
    }

    set({
      neighbourRecallStep: nextStep,
      puzzleResultSolved: solved,
      puzzleResultMessage: `${message} ${remaining} more question${remaining > 1 ? 's' : ''}.`,
      gameState: 'PUZZLE_RESULT',
    });
  },

  advanceAfterResult: () => {
    const state = get();
    const manager = state.sessionManager;

    if (state.activePuzzle?.type === 'THE_NEIGHBOUR') {
      const nextStep = state.neighbourRecallStep + 1;
      const total = state.neighbourPuzzle?.recallQuestions.length ?? 0;
      if (nextStep >= total) return;
      set({
        neighbourRecallStep: nextStep,
        puzzleResultSolved: false,
        puzzleResultMessage: '',
        gameState: 'PUZZLE_ACTIVE',
      });
      return;
    }

    if (!state.puzzleResultSolved) {
      set({
        gameState: 'PUZZLE_ACTIVE',
      });
      return;
    }

    if (!manager) {
      set({ gameState: 'IDLE' });
      return;
    }

    const next = manager.advance();
    if (next) {
      set({
        gameState: 'PUZZLE_INTRO',
        activePuzzle: next,
        puzzleResultMessage: '',
        puzzleResultSolved: false,
      });
      return;
    }

    const neighbour = state.neighbourPuzzle;
    if (neighbour && state.neighbourRecallStep < neighbour.recallQuestions.length) {
      const firstQuestion = neighbour;
      set({
        activePuzzle: firstQuestion,
        puzzleResultMessage: 'A neighbour has returned to check in with you.',
        puzzleResultSolved: false,
        neighbourRecallStep: 0,
        gameState: 'PUZZLE_ACTIVE',
      });
      return;
    }

    const reward = completeSessionForCurrentPlayer(state.sessionManager);
    set({
      gameState: 'SESSION_COMPLETE',
      activePuzzle: null,
      completedReward: reward,
      puzzleResultMessage: '',
      puzzleResultSolved: true,
    });
  },

  continueAfterComplete: () => {
    const state = get();
    if (!state.completedReward) return;
    set({
      gameState: 'IDLE',
      sessionManager: null,
      sessionPlan: null,
      activePuzzle: null,
      neighbourPuzzle: null,
      puzzleResultMessage: '',
      puzzleResultSolved: false,
      neighbourStartSeen: false,
      neighbourRecallStep: 0,
      completedReward: null,
      hasStarted: false,
    });
  },
}));
