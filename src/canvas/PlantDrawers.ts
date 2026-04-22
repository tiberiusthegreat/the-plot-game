import type { GardenObject } from '../types/game';

const TAU = Math.PI * 2;

export function drawLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.ellipse(0, 0, size * 5, size * 8, -0.2, 0, TAU);
  ctx.ellipse(size * 4, size * 2, size * 3, size * 5, 0.9, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawPetal(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.ellipse(0, -size * 8, size * 1.9, size * 4.5, -0.3, 0, TAU);
  ctx.ellipse(size * 1.2, -size * 6, size * 1.8, size * 3.8, 0.5, 0, TAU);
  ctx.ellipse(-size * 1.1, -size * 6, size * 1.8, size * 3.8, -0.5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawStem(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.7);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - size * 2, y - size * 3, x, y - size * 8);
  ctx.stroke();
  ctx.restore();
}

export function drawRose(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const stemY = y + size * 14;
  drawStem(ctx, x, stemY, size, '#3d6b2a');
  drawLeaf(ctx, x - size * 2, y + size * 12, size, '#5a8a3a');
  drawLeaf(ctx, x + size * 2, y + size * 11, size, '#3d6b2a');
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    drawPetal(ctx, x + Math.cos(a) * size * 1.2, y + Math.sin(a) * size * 1.2, size, color, a);
  }
  ctx.fillStyle = '#efebe0';
  ctx.beginPath();
  ctx.arc(x, y, size * 1.1, 0, TAU);
  ctx.fill();
}

export function drawLavender(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  drawStem(ctx, x, y + size * 14, size, '#3d6b2a');
  for (let i = 0; i < 20; i += 1) {
    const row = Math.floor(i / 5);
    const col = i % 5;
    const px = x + (col - 2) * size * 2.2;
    const py = y + row * size * 3.2 - size * 3;
    drawPetal(ctx, px, py, size * 0.55, color, i * 0.2);
  }
}

export function drawSunflower(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  drawStem(ctx, x, y + size * 14, size, '#3d6b2a');
  ctx.fillStyle = '#3d6b2a';
  ctx.beginPath();
  ctx.ellipse(x - size * 0.35, y + size * 2, size * 1.3, size * 0.6, 0, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    const px = x + Math.cos(a) * size * 2.8;
    const py = y + Math.sin(a) * size * 2.8;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, size * 0.9, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#f5efe5';
  ctx.beginPath();
  ctx.arc(x, y, size * 1, 0, TAU);
  ctx.fill();
}

export function drawDaisy(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  drawStem(ctx, x, y + size * 14, size, '#3d6b2a');
  ctx.fillStyle = '#f5efe5';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * size * 2, y + Math.sin(a) * size * 2, size * 1.3, size * 0.55, a, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.8, 0, TAU);
  ctx.fill();
}

export function drawTulip(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  drawStem(ctx, x, y + size * 14, size, '#3d6b2a');
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y - size * 1.2 - i * size * 0.6, size * 1.7, size * 1.5 + i * 0.2, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#2f5f2a';
  ctx.beginPath();
  ctx.ellipse(x, y + size * 1.2, size * 0.7, size * 2.8, 0, 0, TAU);
  ctx.fill();
}

export function drawMint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color;
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * TAU;
    const px = x + Math.cos(a) * size * 1.5;
    const py = y + Math.sin(a) * size * 0.9;
    ctx.beginPath();
    ctx.arc(px, py, size * 0.7, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#4d7c2d';
  ctx.beginPath();
  ctx.ellipse(x, y + size * 2, size * 1, size * 1.5, 0, 0, TAU);
  ctx.fill();
}

export function drawHerb(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  for (let i = 0; i < 7; i += 1) {
    const px = x + i * size * 0.8 - size * 2.4;
    drawStem(ctx, px, y + size * 14, size, '#3d6b2a');
    drawLeaf(ctx, px - size * 0.8, y + size * 8, size, color);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, y, size * 0.9, 0, TAU);
    ctx.fill();
  }
}

export function drawOrchid(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  drawStem(ctx, x, y + size * 14, size, '#3d6b2a');
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(a) * size * 1.3, y + Math.cos(a) * size * 0.6, size * 1.5, size * 2.2, 0.6, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.fillStyle = '#efe4b8';
  ctx.beginPath();
  ctx.arc(x, y, size, 0, TAU);
  ctx.fill();
}

export function drawPot(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - size * 2.3, y + size * 4, size * 4.6, size * 1.8, size * 0.6);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - size * 2.5, y + size * 5, size * 5, size * 2.3, size * 0.7);
  ctx.fill();
  ctx.strokeStyle = '#2c5a24';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function plantDrawer(type: string, ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  switch (type) {
    case 'rose':
      return drawRose(ctx, x, y, size, color);
    case 'lavender':
      return drawLavender(ctx, x, y, size, color);
    case 'sunflower':
      return drawSunflower(ctx, x, y, size, color);
    case 'daisy':
      return drawDaisy(ctx, x, y, size, color);
    case 'tulip':
      return drawTulip(ctx, x, y, size, color);
    case 'mint':
      return drawMint(ctx, x, y, size, color);
    case 'herb':
      return drawHerb(ctx, x, y, size, color);
    case 'orchid':
      return drawOrchid(ctx, x, y, size, color);
    case 'pot':
      return drawPot(ctx, x, y, size, color);
    default:
      return drawRose(ctx, x, y, size, color);
  }
}

export const PLANT_TYPES = ['rose', 'lavender', 'sunflower', 'daisy', 'tulip', 'mint', 'herb', 'orchid'] as const;

export function getPlantTypeFor(id: string) {
  const index = Array.from(id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return PLANT_TYPES[index % PLANT_TYPES.length];
}

export function getPlantPalette(plantType: string, season: string) {
  const warm = ['#e8834a', '#e8c44a', '#d45a5a'];
  const cool = ['#7a9ee8', '#9a7ac8', '#e87ab0'];
  if (plantType === 'orchid' || plantType === 'daisy') {
    return cool[indexForString(plantType)];
  }
  return warm[indexForString(plantType)];
}

function indexForString(str: string) {
  return Math.abs([...str].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % 3;
}
