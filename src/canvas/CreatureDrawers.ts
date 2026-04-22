import type { GardenObject } from '../types/game';

const TAU = Math.PI * 2;

export function drawBird(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, size * 2, size * 1.2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(x - size * 0.6, y - size * 0.2, Math.max(1.4, size * 0.5), 0, TAU);
  ctx.arc(x + size * 0.6, y - size * 0.2, Math.max(1.4, size * 0.5), 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#1f201d';
  ctx.lineWidth = Math.max(1, size * 0.35);
  ctx.beginPath();
  ctx.moveTo(x + size * 0.2, y + size * 0.3);
  ctx.lineTo(x - size * 1.6, y + size * 0.9);
  ctx.moveTo(x + size * 0.2, y + size * 0.3);
  ctx.lineTo(x + size * 1.6, y + size * 0.9);
  ctx.stroke();
  ctx.restore();
}

export function drawBee(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, _color: string, wingPhase = 0) {
  ctx.save();
  const wingPulse = Math.sin(wingPhase) * size * 0.4;
  ctx.fillStyle = '#d8ad24';
  ctx.beginPath();
  ctx.ellipse(x, y, size * 1.5, size * 1.0, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#000';
  for (let i = 0; i < 2; i += 1) {
    const stripeX = x - size * 0.8 + i * size * 0.95;
    ctx.fillRect(stripeX, y - size, size * 0.3, size * 1.95);
  }
  ctx.fillStyle = 'rgba(240,240,250,0.9)';
  ctx.beginPath();
  ctx.ellipse(x - size * 1.6, y - size * 0.2 + wingPulse, size * 0.9, size * 0.3, 0, 0, TAU);
  ctx.ellipse(x + size * 1.4, y - size * 0.2 - wingPulse, size * 0.9, size * 0.3, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawButterfly(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  const wingSize = size * 1.4;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.8, size * 1.2, size * 0.45, 0, 0, TAU);
  ctx.fill();
  for (let i = -1; i <= 1; i += 2) {
    ctx.beginPath();
    ctx.ellipse(x + i * wingSize * 0.2, y, wingSize * 1.1, wingSize * 0.8, i * 0.2, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + i * wingSize * 1.3, y + size * 0.8, wingSize * 0.45, wingSize * 0.65, i * 0.25, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(x, y + size * 0.8, size * 0.12, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawCreature(ctx: CanvasRenderingContext2D, object: GardenObject, x: number, y: number, pulse = 0) {
  const { size, color, variant } = object;
  if (object.type === 'bee') {
    return drawBee(ctx, x, y, size, color, pulse);
  }
  if (object.type === 'bird') {
    return drawBird(ctx, x, y, size, color);
  }
  if (object.type === 'butterfly') {
    return drawButterfly(ctx, x, y, size, color);
  }
  return drawButterfly(ctx, x, y, size, color);
}

export function drawCreatureIcon(ctx: CanvasRenderingContext2D, width: number, height: number, type: GardenObject['type'], variant: string, color: string) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  const mockObj = {
    id: 'icon',
    x: width / 2,
    y: height / 2 - 4,
    size: Math.min(width, height) / 16,
    variant,
    color,
    type,
  };
  if (type === 'bee') {
    drawBee(ctx, width / 2, height / 2, mockObj.size, color, 0);
  } else if (type === 'bird') {
    drawBird(ctx, width / 2, height / 2, mockObj.size, color);
  } else {
    drawButterfly(ctx, width / 2, height / 2, mockObj.size, color);
  }
  ctx.restore();
}
