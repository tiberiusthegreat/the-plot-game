import { useEffect, useRef, useState } from 'react';
import type { GardenObject, GardenScene, TheBeesRoutePuzzle } from '../types/game';
import { GardenCanvas } from '../components/GardenCanvas';
import { drawBee } from '../canvas/CreatureDrawers';
import { drawScene, pxFromSceneX, pxFromSceneY } from '../canvas/GardenRenderer';

interface Props {
  puzzle: TheBeesRoutePuzzle;
  onSubmit: (answer: string[]) => void;
}

interface BeePoint {
  x: number;
  y: number;
  age: number;
}

export function TheBeesRoute({ puzzle, onSubmit }: Props) {
  const [watching, setWatching] = useState(true);
  const [answered, setAnswered] = useState<string[]>([]);
  const [wrongTap, setWrongTap] = useState(false);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);

  const scene: GardenScene = {
    objects: puzzle.flowers,
    season: 'spring',
    timeOfDay: 'morning',
  };

  const flowerPositions = (puzzle.flowers ?? []).map((flower) => [flower.id, flower] as const);
  const flowerMap = new Map(flowerPositions);

  useEffect(() => {
    if (watching) return;
    const overlay = overlayRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;
    const parent = overlay.parentElement;
    if (!parent) return;

    const dpr = window.devicePixelRatio || 1;
    overlay.width = parent.clientWidth * dpr;
    overlay.height = parent.clientHeight * dpr;
    overlay.style.width = `${parent.clientWidth}px`;
    overlay.style.height = `${parent.clientHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    drawScene(overlay, scene);

    if (answered.length < 2) return;
    const points = answered
      .map((id) => flowerMap.get(id))
      .filter((obj): obj is GardenObject => Boolean(obj))
      .map((obj) => ({
        x: pxFromSceneX(overlay.width, obj.x) / dpr,
        y: pxFromSceneY(overlay.height, obj.y) / dpr,
      }));
    if (points.length < 2) return;

    ctx.strokeStyle = '#5a8a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 1) {
      const point = points[i];
      if (!point) continue;
      if (i === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();

    for (const point of points) {
      ctx.fillStyle = '#5a8a3a';
      ctx.beginPath();
      ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [answered, watching, scene, flowerMap]);
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;
    const route = puzzle.route.map((id) => flowerMap.get(id)).filter((obj): obj is GardenObject => Boolean(obj));
    if (route.length < 2) {
      setWatching(false);
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const start = performance.now();
    const trailPoints: BeePoint[] = [];
    let done = false;
    let raf = 0;

    const resize = () => {
      const parent = overlay.parentElement;
      if (!parent) return;
      overlay.width = parent.clientWidth * dpr;
      overlay.height = parent.clientHeight * dpr;
      overlay.style.width = `${parent.clientWidth}px`;
      overlay.style.height = `${parent.clientHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = (now: number) => {
      if (done) return;
      const elapsed = now - start;
      const hop = Math.floor(elapsed / puzzle.beeSpeed);
      const hopProgress = Math.min(1, (elapsed % puzzle.beeSpeed) / puzzle.beeSpeed);
      const from = route[hop];
      const to = route[hop + 1];

      if (!from || !to) {
        done = true;
        setWatching(false);
        return;
      }

      const wobble = Math.sin(elapsed / 90 + hop) * 1.7;
      const x = from.x + (to.x - from.x) * hopProgress;
      const y = from.y + (to.y - from.y) * hopProgress + wobble;
      const px = pxFromSceneX(overlay.width, x) / dpr;
      const py = pxFromSceneY(overlay.height, y) / dpr;

      trailPoints.push({ x: pxFromSceneX(overlay.width, x), y: pxFromSceneY(overlay.height, y), age: 0 });
      ctx.clearRect(0, 0, overlay.width, overlay.height);
      drawScene(overlay, scene);

      for (const point of trailPoints) {
        const alpha = Math.max(0, 1 - point.age / Math.max(1, puzzle.trailDuration));
        if (alpha <= 0.05) continue;
        const sx = point.x / dpr;
        const sy = point.y / dpr;
        ctx.fillStyle = `rgba(255, 235, 150, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 3.4, 2.1, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const point of trailPoints) {
        point.age += 16;
      }

      drawBee(ctx, px, py, 1.1, '#f2cf4c', now / 60);
      raf = requestAnimationFrame(render);
    };

    const parent = overlay.parentElement;
    const ro = new ResizeObserver(() => resize());
    if (parent) ro.observe(parent);
    resize();
    raf = requestAnimationFrame(render);

    return () => {
      done = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [puzzle.route, puzzle.flowers, puzzle.beeSpeed, puzzle.trailDuration]);

  const tap = (id: string) => {
    if (watching) return;
    const nextIndex = answered.length;
    if (id !== puzzle.route[nextIndex]) {
      setAnswered([]);
      setWrongTap(true);
      window.setTimeout(() => setWrongTap(false), 420);
      return;
    }
    const next = [...answered, id];
    setAnswered(next);
    if (next.length === puzzle.route.length) {
      onSubmit(next);
    }
  };

  return (
    <section className="screen-shell">
      <h2 className="screen-title">The Bee's Route</h2>
      <p className="helper-text">
        {watching ? 'Watch the bee route, then repeat it in the same order.' : 'Tap the flowers in route order.'}
      </p>
      <div className="route-area">
        <GardenCanvas
          scene={{ objects: puzzle.flowers, season: 'spring', timeOfDay: 'morning' }}
          selectableObjectIds={puzzle.route}
          onObjectTap={tap}
          highlightedIds={answered}
        />
        <canvas ref={overlayRef} className="bee-overlay" />
        {wrongTap ? <div className="route-warning">That flower was not correct. Start again.</div> : null}
      </div>
      <p className="small-text">
        Step {answered.length} of {puzzle.route.length}
      </p>
      <p className="status-text">Answer: {answered.length ? answered.join(' -> ') : 'ready'}</p>
    </section>
  );
}
