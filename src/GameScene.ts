import { Entity, World, type Scene } from "@waldrumpus/orb";
import { createGhost, createThief } from "./entities";
import { Ethereal, Movement, Position, Size, Style } from "./components";
import { distance } from "./geometry";

const THEFT_RADIUS = 20;

export class GameScene implements Scene {
  private readonly world = new World();
  private readonly thief = createThief(this.world);
  private elapsed = 0;

  constructor(
    private readonly width: number,
    private readonly height: number,
  ) {
    createGhost(this.world);
  }

  update(dt: number): void {
    this.elapsed += dt;

    const p = this.world.get(this.thief, Position)!;
    const m = this.world.get(this.thief, Movement)!;
    p.x += m.vx;
    p.y += m.vy;
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.world.each([Position, Size, Style], (_, position, size, style) => {
      ctx.fillStyle = style.value;
      ctx.fillRect(
        position.x - size.w / 2,
        position.y - size.h / 2,
        size.w,
        size.h,
      );
    });

    this.world.each(
      [Position, Size, Ethereal],
      (_, position, size, ethereal) => {
        ctx.fillStyle = "rgba(200, 200, 255, 0.2)";
        const w = size.w * 1.5;
        const h = size.h * 1.5;
        ctx.save();
        ctx.translate(position.x, position.y);
        ctx.rotate((this.elapsed * Math.PI) / 10);
        const scale = 1 + 0.1 * Math.sin(this.elapsed * 3);
        ctx.scale(scale, scale);
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.restore();
      },
    );
  }

  onKeyDown(e: KeyboardEvent): void {
    switch (e.code) {
      case "ArrowLeft":
        this.setMovement(-1, 0);
        break;
      case "ArrowRight":
        this.setMovement(1, 0);
        break;
      case "ArrowUp":
        this.setMovement(0, -1);
        break;
      case "ArrowDown":
        this.setMovement(0, 1);
        break;
      case "Space":
        this.steal();
        break;
    }
  }

  onKeyUp(e: KeyboardEvent): void {
    this.setMovement(0, 0);
  }

  private setMovement(vx: number, vy: number): void {
    const m = this.world.get(this.thief, Movement);
    m!.vx = vx;
    m!.vy = vy;
  }

  private steal(): void {
    const p = this.world.get(this.thief, Position)!;
    const possibleVictims: Entity[] = [];

    this.world.each([Position], (e, position) => {
      if (distance(p, position) < THEFT_RADIUS) {
        possibleVictims.push(e);
      }
    });

    for (const e of possibleVictims) {
      if (this.stealFrom(e)) {
        break;
      }
    }
  }

  private stealFrom(e: Entity): boolean {
    const stealables = this.getStealableComponents(e);
    if (stealables.length === 0) {
      return false;
    }
    const stolenComponent =
      stealables[Math.floor(Math.random() * stealables.length)];
    this.world.remove(e, stolenComponent);
    this.world.add(this.thief, stolenComponent);
    return true;
  }

  private getStealableComponents(e: Entity): Array<Ethereal> {
    return [this.world.get(e, Ethereal)].filter((c) => c != null);
  }
}
