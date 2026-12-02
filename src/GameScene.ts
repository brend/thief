import { Entity, KeyboardState, World, type Scene } from "@waldrumpus/orb";
import { createGhost, createGoal, createThief, createWall } from "./entities";
import { Ethereal, Movement, Position, Size, Style } from "./components";
import { distance } from "./geometry";
import { updateMovement } from "./systems/movement";
import { updateGamePhase } from "./systems/winning";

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
    createWall(this.world, 160, height / 2, 6, height);
    createGoal(this.world, width - 20, height / 2);
  }

  update(dt: number, keyboard?: KeyboardState): void {
    this.elapsed += dt;

    if (keyboard) {
      this.processKeys(keyboard);
    }

    updateMovement(this.world, dt);
    updateGamePhase(this.world);
  }

  private processKeys(keyboard: KeyboardState): void {
    let vx = 0,
      vy = 0;
    if (keyboard.isDown("ArrowUp")) {
      vy = -20;
    }
    if (keyboard.isDown("ArrowDown")) {
      vy = 20;
    }
    if (keyboard.isDown("ArrowLeft")) {
      vx = -20;
    }
    if (keyboard.isDown("ArrowRight")) {
      vx = 20;
    }
    this.setMovement(vx, vy);
    if (keyboard.wasPressed("Space")) {
      this.steal();
    }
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

    this.world.each([Position, Size, Ethereal], (_, position, size) => {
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
    });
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
