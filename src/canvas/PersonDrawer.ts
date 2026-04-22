import type { GardenObject } from '../types/game';

export function drawPerson(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, variant: string, detail?: string) {
  const palette = resolvePersonPalette(variant);
  ctx.save();
  ctx.fillStyle = palette.clothes;
  ctx.beginPath();
  ctx.roundRect(x - size * 2.2, y + size * 0.8, size * 4.4, size * 1.8, size * 0.35);
  ctx.fill();
  ctx.fillStyle = '#f0d7c0';
  ctx.beginPath();
  ctx.ellipse(x, y, size * 1.1, size * 1.25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.ellipse(x, y - size * 0.8, size * 1.3, size * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (palette.style === 'bun') {
    ctx.beginPath();
    ctx.ellipse(x - size * 0.35, y - size * 1.35, size * 0.42, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (palette.style === 'curly') {
    ctx.strokeStyle = '#684430';
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      const loopX = x - size * 0.95 + i * size * 0.45;
      ctx.arc(loopX, y - size * 0.8, size * 0.32, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#7b5b3e';
  ctx.beginPath();
  ctx.arc(x - size * 0.45, y - size * 0.15, size * 0.2, 0, Math.PI * 2);
  ctx.arc(x + size * 0.45, y - size * 0.15, size * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4f2b1d';
  ctx.beginPath();
  ctx.arc(x, y + size * 0.15, size * 0.12, 0, Math.PI * 2);
  ctx.fill();
  if (detail) {
    ctx.fillStyle = '#3b3b2f';
    ctx.font = `${Math.max(7, size * 1.4)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(detail, x, y + size * 3.5);
  }
  ctx.restore();
}

export function drawPersonObject(
  ctx: CanvasRenderingContext2D,
  object: GardenObject,
  pxX: number,
  pxY: number,
) {
  drawPerson(ctx, pxX, pxY, object.size, object.variant, object.detail);
}

function resolvePersonPalette(variant: string) {
  const style = ['short', 'bun', 'curly'][Math.abs([...variant].reduce((acc, c) => acc + c.charCodeAt(0), 0)) % 3];
  const hair = ['#f3e2ba', '#a17f57', '#6f4f2a', '#c47f55'][Math.abs(variant.length) % 4];
  const clothes = ['#8b5a2b', '#5a8a3a', '#e87ab0', '#9a7ac8'][variant.length % 4];
  return { style, hair, clothes };
}
