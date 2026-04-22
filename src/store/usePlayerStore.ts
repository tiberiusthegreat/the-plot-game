import { create } from 'zustand';
import { DEFAULT_PLAYER_GARDEN, isSessionAvailable, loadPlayerGardenFromStorage, savePlayerGarden, updateStreakAndGarden } from '../engine/GardenEvolution';
import type { PlayerGarden } from '../types/game';

interface PlayerState {
  playerGarden: PlayerGarden;
  loading: boolean;
  load: () => void;
  save: () => void;
  completeSession: (difficulty: 1 | 2 | 3 | 4) => void;
  hasSessionAvailable: () => boolean;
  setPlayerGarden: (garden: PlayerGarden) => void;
}

export const usePlayerStore = create<PlayerState>()((set, get) => ({
  playerGarden: DEFAULT_PLAYER_GARDEN,
  loading: true,
  load: () => {
    const loaded = loadPlayerGardenFromStorage();
    set({ playerGarden: loaded, loading: false });
  },
  save: () => {
    savePlayerGarden(get().playerGarden);
  },
  setPlayerGarden: (garden) => {
    set({ playerGarden: garden });
    savePlayerGarden(garden);
  },
  completeSession: (difficulty) => {
    const update = updateStreakAndGarden(get().playerGarden, difficulty);
    set({ playerGarden: update });
    savePlayerGarden(update);
  },
  hasSessionAvailable: () => isSessionAvailable(get().playerGarden),
}));
