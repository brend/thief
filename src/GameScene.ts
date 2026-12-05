import {
  Entity,
  KeyboardState,
  Sprite,
  World,
  type Scene,
} from "@waldrumpus/orb";
import { Ethereal, Movement, Position, Size, Style } from "./components";
import { distance } from "./geometry";
import { updateMovement } from "./systems/movement";
import { thiefTouchesGoal, updateGamePhase } from "./systems/winning";
import { getStealableComponents } from "./stealable";
import { GamePhase } from "./phases";
import { levels } from "./levels";
import type { TouchControls } from "./TouchControls";
import { updateAnimations } from "./systems/animation";

const THIEF_SPEED = 60;
const THEFT_RADIUS = 20;

export class GameScene implements Scene {
  private readonly world = new World();
  private readonly thief: Entity;
  private elapsed = 0;
  private phase: GamePhase = "playing";
  private gameOverMessage?: Entity;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly touch?: TouchControls,
  ) {
    this.thief = levels[0].build(this.world);
  }

  update(dt: number, keyboard?: KeyboardState): void {
    this.elapsed += dt;

    this.processInput(keyboard);

    updateMovement(this.world, dt);
    //updateGamePhase(this.world);

    if (!this.gameOverMessage && thiefTouchesGoal(this.world)) {
      this.gameOverMessage = this.world.create(
        new Sprite("assets/you-won.png"),
        new Position(320 / 2, 30),
      );
    }

    updateAnimations(this.world, dt);
  }

  private processInput(keyboard?: KeyboardState): void {
    let vx = 0;
    let vy = 0;
    if (
      keyboard?.isDown("ArrowUp") || keyboard?.isDown("KeyW") || this.touch?.isDown("up")
    ) {
      vy = -THIEF_SPEED;
    }
    if (
      keyboard?.isDown("ArrowDown") || keyboard?.isDown("KeyS") || this.touch?.isDown("down")
    ) {
      vy = THIEF_SPEED;
    }
    if (
      keyboard?.isDown("ArrowLeft") || keyboard?.isDown("KeyA") || this.touch?.isDown("left")
    ) {
      vx = -THIEF_SPEED;
    }
    if (
      keyboard?.isDown("ArrowRight") || keyboard?.isDown("KeyD") || this.touch?.isDown("right")
    ) {
      vx = THIEF_SPEED;
    }
    this.setMovement(vx, vy);
    const touchStealPressed = this.touch?.consumeStealPress();
    if (touchStealPressed || keyboard?.wasPressed("Space") || keyboard?.wasPressed("KeyE")) {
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

    this.world.each([Position, Sprite], (_, position, sprite) => {
      if (!sprite.ready) return;

      sprite.render(
        ctx,
        position.x - sprite.width / 2,
        position.y - sprite.height / 2,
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
    const stealables = getStealableComponents(this.world, e);
    if (stealables.length === 0) {
      return false;
    }
    const stolenComponent =
      stealables[Math.floor(Math.random() * stealables.length)];
    this.world.remove(e, stolenComponent);
    this.world.add(this.thief, stolenComponent);
    return true;
  }
}
