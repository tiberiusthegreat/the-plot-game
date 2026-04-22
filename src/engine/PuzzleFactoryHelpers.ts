import type { GardenObject } from '../types/game';
import { PLANT_TYPES } from '../canvas/PlantDrawers';

const PLANETS = ['rose', 'lavender', 'sunflower', 'daisy', 'tulip', 'mint', 'herb', 'orchid'];
const BIRD_VARIANTS = ['sparrow', 'robin', 'tit', 'wren', 'finch'];
const BUTTER_VARIANTS = ['blueWing', 'yellowWing', 'purpleWing', 'striped', 'summer'];
const BEE_VARIANTS = ['honeybee', 'wildBee', 'slowBee', 'smallBee'];
const COLS = ['#e8834a', '#e8c44a', '#d45a5a', '#7a9ee8', '#9a7ac8', '#e87ab0'];

export function randomRange(min: number, max: number) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

export function getFlowerTemplate(count: number): GardenObject[] {
  return Array.from({ length: count }).map((_, i) => {
    const variant = PLANETS[i % PLANETS.length];
    return {
      id: `flower-${variant}-${i}`,
      type: 'flower',
      x: 12 + ((i * 9.2) % 76),
      y: 50 + ((i * 3.7) % 18),
      variant,
      size: 0.9 + (i % 3) * 0.15,
      color: COLS[i % COLS.length],
    };
  });
}

export function getCreatureTemplate(_scene: { objects?: GardenObject[] }, count = 6): GardenObject[] {
  const creatures = [
    ...BIRD_VARIANTS.map((variant, i) => createCreature(`bird-${i}`, 'bird', variant, 70 + i * 3, 29 + (i % 3))),
    ...BUTTER_VARIANTS.map((variant, i) => createCreature(`butterfly-${i}`, 'butterfly', variant, 18 + i * 5, 28 + (i % 2))),
    ...BEE_VARIANTS.map((variant, i) => createCreature(`bee-${i}`, 'bee', variant, 45 + i * 4, 42 + (i % 2))),
  ].slice(0, count);
  return creatures;
}

function createCreature(id: string, type: 'bird' | 'butterfly' | 'bee', variant: string, x: number, y: number): GardenObject {
  return {
    id,
    type,
    x: Math.max(8, Math.min(90, x)),
    y: Math.max(20, Math.min(45, y)),
    variant,
    size: 1,
    color: COLS[Math.abs(variant.length + x + y) % COLS.length],
  };
}

export function plantObjectsForSeason(_season: string, count = 8): GardenObject[] {
  return PLANT_TYPES.slice(0, count).map((variant, i) => ({
    id: `season-${variant}-${i}`,
    type: 'plant',
    x: 15 + i * 8.8,
    y: 56 + ((i * 2.5) % 8),
    variant,
    size: 0.8 + (i % 3) * 0.11,
    color: COLS[i % COLS.length],
  }));
}
