import type { GardenObject, GardenScene } from '../types/game';
import { sceneForDay } from '../engine/GardenEvolution';

export function sessionRewardScene(day: number, reward: GardenObject): GardenScene {
  const scene = sceneForDay(day);
  const next = { ...scene };
  next.objects = [...scene.objects, reward];
  return next;
}
