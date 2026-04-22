export interface BeeTrailPoint {
  x: number;
  y: number;
  age: number;
}

export class BeeAnimator {
  private startTime = 0;
  private hopStart = 0;
  private current = 0;
  private onFrame?: (x: number, y: number, progress: number, phase: number) => void;
  private readonly points: BeeTrailPoint[] = [];
  private route: { x: number; y: number }[] = [];
  private speed = 500;
  private trailMs = 3000;
  private running = false;

  setRoute(route: { x: number; y: number }[], beeSpeed: number, trailDuration: number, onFrame: BeeAnimator['onFrame']) {
    this.route = route;
    this.speed = Math.max(150, beeSpeed);
    this.trailMs = Math.max(200, trailDuration);
    this.onFrame = onFrame;
  }

  start(timestamp = performance.now()) {
    if (!this.route.length) return;
    this.running = true;
    this.startTime = timestamp;
    this.hopStart = timestamp;
    this.current = 0;
    this.points.length = 0;
    this.tick(timestamp);
  }

  private moveAt(time: number): { x: number; y: number; progress: number; phase: number; done: boolean } {
    const hopIndex = Math.floor((time - this.hopStart) / this.speed);
    const clampedHop = Math.min(hopIndex, Math.max(0, this.route.length - 2));
    const hopElapsed = (time - this.hopStart) % this.speed;
    const progress = Math.min(1, hopElapsed / this.speed);
    const phase = this.current + 1 + (clampedHop - this.current > 0 ? 1 : 0);
    const from = this.route[Math.min(this.current, this.route.length - 1)] || this.route[0];
    const to = this.route[Math.min(this.current + 1, this.route.length - 1)] || from;
    const yWiggle = Math.sin(progress * Math.PI * 2 + this.current) * 2;
    const x = from.x + (to.x - from.x) * progress;
    const y = from.y + (to.y - from.y) * progress + yWiggle;
    const done = clampedHop >= this.route.length - 2 && progress >= 1;
    return { x, y, progress, phase: this.current + 1, done };
  }

  tick = (time: number) => {
    if (!this.running || !this.onFrame || this.route.length < 2) return;
    const { x, y, progress, phase, done } = this.moveAt(time);
    if (progress >= 1 && this.current < this.route.length - 2) {
      this.current += 1;
      this.hopStart = time - (time - this.hopStart - this.speed * Math.floor((time - this.hopStart) / this.speed));
      this.points.push({ x: this.route[this.current].x, y: this.route[this.current].y, age: 0 });
    }
    const wingPhase = time / 80;
    this.points.forEach((p) => {
      p.age += 16;
    });
    while (this.points.length > 10) {
      this.points.shift();
    }
    this.onFrame(x, y, progress, wingPhase);
    if (!done) {
      requestAnimationFrame(this.tick);
      return;
    }
    this.running = false;
    this.onFrame(this.route[this.route.length - 1].x, this.route[this.route.length - 1].y, 1, wingPhase);
  };

  getTrail() {
    return this.points.filter((point) => point.age < this.trailMs).map((point) => ({ ...point }));
  }

  stop() {
    this.running = false;
  }
}
