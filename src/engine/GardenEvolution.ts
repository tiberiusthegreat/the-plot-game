import type { DifficultyLevel, GardenObject, GardenScene, PlayerGarden, Season, TimeOfDay } from '../types/game';
import { getPlantTypeFor, PLANT_TYPES } from '../canvas/PlantDrawers';

const PLANT_COLORS = ['#e8834a', '#e8c44a', '#d45a5a', '#7a9ee8', '#9a7ac8', '#e87ab0'];
const CREATURES = ['bird', 'bee', 'butterfly', 'bird', 'bee', 'bird'];

function monthToSeason(month: number): Season {
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

function dayOfYear(date = new Date()) {
  return Math.floor((date.valueOf() - new Date(date.getFullYear(), 0, 0).valueOf()) / 8.64e7);
}

export function initialGardenScene(season: Season = currentSeason()): GardenScene {
  const objects: GardenObject[] = [];
  const timeOfDay: TimeOfDay = 'morning';
  for (let i = 0; i < 10; i += 1) {
    const plantType = PLANT_TYPES[i % PLANT_TYPES.length];
    objects.push({
      id: `plant-${i}`,
      type: 'plant',
      x: 10 + ((i * 8.7) % 84),
      y: 54 + (i % 6) * 2.8,
      variant: plantType,
      size: 0.7 + (i % 4) * 0.16,
      color: PLANT_COLORS[(i + 3) % PLANT_COLORS.length],
    });
  }
  objects.push(
    { id: 'bee-1', type: 'bee', x: 38, y: 44, variant: 'honeybee', size: 1, color: '#f2cf4c' },
    { id: 'bird-1', type: 'bird', x: 72, y: 30, variant: 'sparrow', size: 1.1, color: '#3a6fa5' },
    { id: 'butterfly-1', type: 'butterfly', x: 20, y: 28, variant: 'monarch', size: 1, color: '#a84d7b' },
  );
  return {
    objects,
    season,
    timeOfDay,
    weatherOverlay: 'sunny',
  };
}

export function currentSeason(): Season {
  return monthToSeason(new Date().getMonth());
}

export function seasonFromDay(dayStreak: number): Season {
  const month = (2 + dayStreak) % 12;
  return monthToSeason(month);
}

function makeTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning' as TimeOfDay;
  if (h < 17) return 'afternoon' as TimeOfDay;
  return 'evening' as TimeOfDay;
}

export function sceneForDay(streak: number): GardenScene {
  const season = currentSeason();
  return {
    ...initialGardenScene(season),
    timeOfDay: makeTimeOfDay(),
  };
}

export const PLAYER_GARDEN_STORAGE_KEY = 'the-plot-player-garden';

export const DEFAULT_PLAYER_GARDEN: PlayerGarden = {
  dayStreak: 0,
  totalDaysPlayed: 0,
  lastPlayedDate: '',
  unlockedPlants: ['rose', 'lavender'],
  unlockedCreatures: ['sparrow', 'honeybee'],
  currentSeason: currentSeason(),
  gardenLayout: initialGardenScene(currentSeason()).objects,
};

export function loadPlayerGardenFromStorage(): PlayerGarden {
  if (typeof window === 'undefined') return DEFAULT_PLAYER_GARDEN;
  try {
    const raw = localStorage.getItem(PLAYER_GARDEN_STORAGE_KEY);
    if (!raw) return DEFAULT_PLAYER_GARDEN;
    const parsed = JSON.parse(raw) as PlayerGarden;
    return {
      ...DEFAULT_PLAYER_GARDEN,
      ...parsed,
      gardenLayout: parsed.gardenLayout?.length ? parsed.gardenLayout : DEFAULT_PLAYER_GARDEN.gardenLayout,
    };
  } catch {
    return DEFAULT_PLAYER_GARDEN;
  }
}

export function savePlayerGarden(garden: PlayerGarden) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PLAYER_GARDEN_STORAGE_KEY, JSON.stringify(garden));
}

export function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function isSessionAvailable(garden: PlayerGarden) {
  return garden.lastPlayedDate !== todayIsoDate();
}

export function updateStreakAndGarden(garden: PlayerGarden, rewardType: 1 | 2 | 3 | 4): PlayerGarden {
  const today = todayIsoDate();
  const todayAlreadyPlayed = garden.lastPlayedDate === today;
  const dayStreak = todayAlreadyPlayed ? garden.dayStreak : garden.dayStreak + 1;
  const totalDaysPlayed = garden.totalDaysPlayed + (todayAlreadyPlayed ? 0 : 1);

  const reward = rewardFromDifficulty(dayStreak, totalDaysPlayed, rewardType);
  const gardenLayout = [...(garden.gardenLayout || []), reward];
  const nextSeason = seasonFromDay(dayStreak + 1);

  const unlockPlant = `plant-${getPlantTypeFor(reward.id)}`;
  const unlockedPlants = reward.type === 'flower' || reward.type === 'plant'
    ? Array.from(new Set([...garden.unlockedPlants, reward.variant]))
    : garden.unlockedPlants;
  const unlockedCreatures = reward.type === 'bird' || reward.type === 'bee'
    ? Array.from(new Set([...garden.unlockedCreatures, reward.variant]))
    : garden.unlockedCreatures;

  return {
    ...garden,
    dayStreak,
    totalDaysPlayed,
    lastPlayedDate: today,
    currentSeason: nextSeason,
    gardenLayout,
    unlockedPlants,
    unlockedCreatures,
  };
}

export function rewardFromDifficulty(dayStreak: number, totalDays: number, difficulty: DifficultyLevel | 1 | 2 | 3 | 4): GardenObject {
  const day = Math.max(1, dayStreak);
  if (day <= 7) {
    const plant = PLANT_TYPES[(day + totalDays) % PLANT_TYPES.length];
    return {
      id: `reward-${day}-${Date.now()}`,
      type: 'flower',
      x: 12 + ((day * 7) % 70),
      y: 58 + ((day * 4) % 10),
      variant: plant,
      size: 1.5,
      color: PLANT_COLORS[(day + totalDays) % PLANT_COLORS.length],
    };
  }
  if (day <= 14) {
    return {
      id: `reward-bird-${day}-${Date.now()}`,
      type: 'bird',
      x: 28 + (day % 10) * 6,
      y: 32 + (day % 3) * 4,
      variant: CREATURES[day % CREATURES.length],
      size: 1.1,
      color: PLANT_COLORS[(day + totalDays + 2) % PLANT_COLORS.length],
    };
  }
  const rewardType = difficulty > 2 ? 'flower' : 'plant';
  const variant = rewardType === 'flower' ? PLANT_TYPES[(day + totalDays) % PLANT_TYPES.length] : 'sunflower';
  const x = 14 + (totalDays % 11) * 7;
  const y = 52 + (totalDays % 7);
  return {
    id: `reward-${rewardType}-${day}-${Date.now()}`,
    type: rewardType,
    x,
    y,
    variant,
    size: 1.2,
    color: PLANT_COLORS[(day * 2 + totalDays) % PLANT_COLORS.length],
  };
}
