import type { GardenObject } from '../types/game';
import { plantDrawer } from './PlantDrawers';

export function drawPlantToCanvas(
  canvas: HTMLCanvasElement,
  plant: GardenObject | undefined,
  color: string,
  silhouette: boolean,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !plant) return;

  const width = canvas.width || 72;
  const height = canvas.height || 72;
  ctx.clearRect(0, 0, width, height);

  if (silhouette) {
    plantDrawer(plant.variant, ctx, width / 2, height * 0.55, Math.max(0.9, plant.size), '#3a2e1e');
    return;
  }

  plantDrawer(plant.variant, ctx, width / 2, height * 0.55, Math.max(0.9, plant.size), color);
}
