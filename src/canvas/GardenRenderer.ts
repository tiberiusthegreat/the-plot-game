import type { GardenObject, GardenScene, Season, TimeOfDay } from '../types/game';
import { plantDrawer, PLANT_TYPES } from './PlantDrawers';
import { drawCreature } from './CreatureDrawers';
import { drawPersonObject } from './PersonDrawer';

export interface SceneStyle {
  skyTop: string;
  skyBottom: string;
  ground: string;
  grass: string;
  foliage: string;
  path: string;
  light: string;
}

const THEME_BY_SEASON: Record<Season, SceneStyle> = {
  spring: {
    skyTop: '#b8d4f0',
    skyBottom: '#d4e8c2',
    ground: '#8B7355',
    grass: '#5a8a3a',
    foliage: '#3d6b2a',
    path: '#a89880',
    light: 'rgba(255, 235, 150, 0.35)',
  },
  summer: {
    skyTop: '#b8d4f0',
    skyBottom: '#d4e8c2',
    ground: '#8B7355',
    grass: '#5a8a3a',
    foliage: '#3d6b2a',
    path: '#a89880',
    light: 'rgba(255, 235, 150, 0.4)',
  },
  autumn: {
    skyTop: '#b8d4f0',
    skyBottom: '#d4e8c2',
    ground: '#8B7355',
    grass: '#5a8a3a',
    foliage: '#3d6b2a',
    path: '#a89880',
    light: 'rgba(255, 190, 120, 0.35)',
  },
  winter: {
    skyTop: '#b8d4f0',
    skyBottom: '#d4e8c2',
    ground: '#8B7355',
    grass: '#5a8a3a',
    foliage: '#3d6b2a',
    path: '#a89880',
    light: 'rgba(235, 235, 255, 0.2)',
  },
};

export function sceneStyleFor(season: Season): SceneStyle {
  return THEME_BY_SEASON[season];
}

function clamp(v: number) {
  return Math.max(0, Math.min(100, v));
}

export function pxFromSceneX(canvasWidth: number, x: number, margin = 0) {
  return (margin / 2) + (clamp(x) / 100) * (canvasWidth - margin);
}

export function pxFromSceneY(canvasHeight: number, y: number) {
  return (clamp(y) / 100) * canvasHeight;
}

export function drawSky(ctx: CanvasRenderingContext2D, w: number, h: number, scene: GardenScene) {
  const style = sceneStyleFor(scene.season);
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.3);
  grad.addColorStop(0, style.skyTop);
  grad.addColorStop(1, style.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h * 0.3);

  const sunGlow = ctx.createRadialGradient(w * 0.78, h * 0.16, 10, w * 0.78, h * 0.16, w * 0.24);
  sunGlow.addColorStop(0, 'rgba(255, 240, 190, 0.92)');
  sunGlow.addColorStop(0.25, 'rgba(255, 230, 170, 0.28)');
  sunGlow.addColorStop(1, 'rgba(255, 230, 170, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, w, h * 0.44);

  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i += 1) {
    const cx = w * (0.14 + i * 0.2);
    const cy = h * (0.12 + (i % 2) * 0.04);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42 + i * 8, 16 + (i % 2) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawGround(ctx: CanvasRenderingContext2D, w: number, h: number, scene: GardenScene) {
  const style = sceneStyleFor(scene.season);
  const groundTop = h * 0.34;
  const earth = ctx.createLinearGradient(0, groundTop, 0, h);
  earth.addColorStop(0, '#9b8363');
  earth.addColorStop(1, style.ground);
  ctx.fillStyle = earth;
  ctx.fillRect(0, groundTop, w, h * 0.66);

  const hill = ctx.createLinearGradient(0, h * 0.42, 0, h);
  hill.addColorStop(0, '#77a84d');
  hill.addColorStop(1, style.grass);
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.58);
  ctx.bezierCurveTo(w * 0.18, h * 0.48, w * 0.34, h * 0.56, w * 0.52, h * 0.52);
  ctx.bezierCurveTo(w * 0.68, h * 0.5, w * 0.82, h * 0.58, w, h * 0.5);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  ctx.beginPath();
  ctx.ellipse(w * 0.28, h * 0.62, w * 0.36, h * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = style.path;
  ctx.beginPath();
  ctx.moveTo(w * 0.46, h);
  ctx.bezierCurveTo(w * 0.42, h * 0.84, w * 0.53, h * 0.72, w * 0.5, h * 0.58);
  ctx.bezierCurveTo(w * 0.48, h * 0.52, w * 0.54, h * 0.46, w * 0.58, h * 0.38);
  ctx.lineTo(w * 0.67, h * 0.38);
  ctx.bezierCurveTo(w * 0.61, h * 0.48, w * 0.57, h * 0.56, w * 0.6, h * 0.64);
  ctx.bezierCurveTo(w * 0.64, h * 0.78, w * 0.58, h * 0.88, w * 0.62, h);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#f8f1e4';
  for (let i = 0; i < 8; i += 1) {
    const px = w * (0.48 + (i % 3) * 0.03 - 0.04);
    const py = h * (0.96 - i * 0.07);
    ctx.beginPath();
    ctx.ellipse(px, py, 14 - i * 0.7, 7 - i * 0.3, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawFoliage(ctx: CanvasRenderingContext2D, w: number, h: number, scene: GardenScene) {
  const style = sceneStyleFor(scene.season);
  ctx.fillStyle = style.foliage;
  for (let i = 0; i < 12; i += 1) {
    const x = ((i * 73) % 100) + 7;
    const y = 48 + ((i * 37) % 20);
    ctx.beginPath();
    const cx = pxFromSceneX(w, x, 0);
    const cy = pxFromSceneY(h, y);
    ctx.ellipse(cx, cy, 54 + (i % 3) * 14, 38 + (i % 4) * 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.4;
  ctx.fillStyle = '#7aa553';
  for (let i = 0; i < 9; i += 1) {
    const cx = pxFromSceneX(w, 18 + i * 10, 0);
    const cy = pxFromSceneY(h, 56 + ((i * 11) % 26));
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 46, Math.PI / 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawMorningLight(ctx: CanvasRenderingContext2D, w: number, h: number, scene: GardenScene) {
  const style = sceneStyleFor(scene.season);
  const overlay = ctx.createRadialGradient(w * 0.55, h * 0.04, 60, w * 0.55, h * 0.3, w * 0.6);
  overlay.addColorStop(0, style.light);
  overlay.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, w, h);
}

export function getChangedObjects(sceneBefore: GardenScene, sceneAfter: GardenScene): GardenObject[] {
  const beforeMap = new Map(sceneBefore.objects.map((obj) => [obj.id, obj]));
  const changed: GardenObject[] = [];
  for (const obj of sceneAfter.objects) {
    const before = beforeMap.get(obj.id);
    if (
      !before ||
      before.type !== obj.type ||
      before.variant !== obj.variant ||
      before.x !== obj.x ||
      before.y !== obj.y ||
      before.color !== obj.color
    ) {
      changed.push(obj);
    }
  }
  return changed;
}

export function drawWeather(ctx: CanvasRenderingContext2D, w: number, h: number, overlay?: string) {
  if (overlay === 'misty') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,255,255,0.15)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(200,210,225,0.22)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  if (overlay === 'overcast') {
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.35);
    g.addColorStop(0, 'rgba(180,190,205,0.25)');
    g.addColorStop(1, 'rgba(180,190,205,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}

export function drawObject(
  ctx: CanvasRenderingContext2D,
  obj: GardenObject,
  w: number,
  h: number,
  scene: GardenScene,
  highlight = false,
) {
  const x = pxFromSceneX(w, obj.x, 0);
  const y = pxFromSceneY(h, obj.y);
  const depthScale = 0.92 + clamp(obj.y) / 110;
  if (highlight) {
    const pulse = Math.max(12, obj.size * 12 * depthScale);
    ctx.strokeStyle = '#5a8a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, pulse + 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  const cx = x;
  const cy = y;
  if (obj.type === 'flower' || obj.type === 'plant') {
    plantDrawer(obj.variant, ctx, cx, cy, Math.max(2.4, obj.size * 2.9 * depthScale), obj.color || pickPlantColor(obj.variant, scene.season));
  } else if (obj.type === 'bird' || obj.type === 'bee' || obj.type === 'butterfly') {
    drawCreature(ctx, { ...obj, size: Math.max(2, obj.size * 2.4 * depthScale) }, cx, cy);
  } else if (obj.type === 'person') {
    drawPersonObject(ctx, { ...obj, size: Math.max(3.6, obj.size * 1.5 * depthScale) }, cx, cy);
  } else if (obj.type === 'pot') {
    plantDrawer('pot', ctx, cx, cy, Math.max(2.6, obj.size * 2.2 * depthScale), obj.color || pickPlantColor('pot', scene.season));
  } else if (obj.type === 'stone') {
    const size = obj.size * 9 * depthScale;
    ctx.fillStyle = sceneStyleFor(scene.season).path;
    ctx.beginPath();
    ctx.ellipse(cx, cy, size, size * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efe7da';
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.2, cy - size * 0.06, size * 0.35, size * 0.24, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    plantDrawer('pot', ctx, cx, cy, obj.size, '#9a7ac8');
  }
}

function pickPlantColor(variant: string, season: string) {
  if (season === 'winter') return '#9a7ac8';
  if (variant === 'sunflower' || variant === 'orchid') return '#7a9ee8';
  const warm = ['#e8834a', '#e8c44a', '#d45a5a'];
  const cool = ['#7a9ee8', '#9a7ac8', '#e87ab0'];
  const index = Math.abs([...variant].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % warm.length;
  return PLANT_TYPES.includes(variant as (typeof PLANT_TYPES)[number]) && variant !== 'daisy' ? warm[index] : cool[index];
}

export function drawScene(canvas: HTMLCanvasElement | null, scene: GardenScene, _timeOfDay?: TimeOfDay) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas;
  const sortedObjects = [...scene.objects].sort((a, b) => a.y - b.y);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  drawSky(ctx, width, height, scene);
  drawGround(ctx, width, height, scene);
  drawFoliage(ctx, width, height, scene);
  for (const obj of sortedObjects) {
    drawObject(ctx, obj, width, height, scene);
  }
  drawMorningLight(ctx, width, height, scene);
  drawWeather(ctx, width, height, scene.weatherOverlay);
  ctx.restore();
}
