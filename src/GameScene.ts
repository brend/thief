import {
  Entity,
  KeyboardState,
  Sprite,
  World,
  type Scene,
} from "@waldrumpus/orb";
import {
  Effect,
  Ethereal,
  Movement,
  Orbit,
  Position,
  Size,
  Style,
  SinkAnimation,
} from "./components";
import { distance } from "./geometry";
import { updateMovement } from "./systems/movement";
import { thiefTouchesGoal } from "./systems/winning";
import { getStealableComponents } from "./stealable";
import { GamePhase } from "./phases";
import { levels } from "./levels";
import type { TouchControls } from "./TouchControls";
import { updateAnimations } from "./systems/animation";
import { drawStealIndicator } from "./stealIndicator";
import { updateSinking } from "./systems/hazards";
import { updateEffects } from "./systems/effects";
import { posix } from "path/win32";

const THIEF_SPEED = 60;
const THEFT_RADIUS = 20;

type StealTarget = {
  entity: Entity;
  position: Position;
  components: object[];
};

export class GameScene implements Scene {
  private readonly world = new World();
  private readonly thief: Entity;
  private elapsed = 0;
  private phase: GamePhase = "playing";

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly touch?: TouchControls,
  ) {
    this.thief = levels[0].build(this.world);
  }

  update(dt: number, keyboard?: KeyboardState): void {
    switch (this.phase) {
      case "playing":
        this.updatePlaying(dt, keyboard);
        break;
      case "paused":
        this.updatePaused();
        break;
      case "won":
        this.updateVictory(dt);
        break;
      case "lost":
        this.updateDefeat(dt);
        break;
    }
  }

  private updateVictory(dt: number): void {
    this.elapsed += dt;
    updateAnimations(this.world, dt);
    updateEffects(this.world, dt);
  }

  private updateDefeat(dt: number): void {
    this.elapsed += dt;
    updateAnimations(this.world, dt);
    updateEffects(this.world, dt);
  }

  private updatePaused(): void {}

  private updatePlaying(dt: number, keyboard?: KeyboardState): void {
    this.elapsed += dt;
    this.processInput(keyboard);
    updateMovement(this.world, dt);
    const sunken = updateSinking(this.world);
    this.updateSunkenEntities(sunken);
    if (this.phase === "playing") {
      this.checkVictory();
    }
    updateAnimations(this.world, dt);
    updateEffects(this.world, dt);
  }

  private checkVictory(): void {
    if (thiefTouchesGoal(this.world, this.thief)) {
      this.changePhase("won");
    }
  }

  private changePhase(newPhase: GamePhase): void {
    if (this.phase === newPhase) {
      return;
    }

    this.phase = newPhase;

    switch (this.phase) {
      case "won":
        this.world.create(
          new Sprite("assets/you-won.png"),
          new Position(this.width / 2, this.height / 2),
        );
        break;
      case "lost":
        this.world.create(
          new Sprite("assets/you-lost.png"),
          new Position(this.width / 2, this.height / 2),
        );
        break;
    }
  }

  private updateSunkenEntities(sunken: Set<Entity>): void {
    for (const e of sunken) {
      const p = this.world.get(e, Position);
      const s = this.world.get(e, Sprite);
      if (p && s) {
        this.createSinkingAnimation(p.copy(), s);
      }
      if (e === this.thief) {
        this.changePhase("lost");
      }
      this.world.destroy(e);
    }
  }

  private createSinkingAnimation(p: Position, s: Sprite): void {
    this.world.create(s, p, new SinkAnimation(1), new Effect());
  }

  private processInput(keyboard?: KeyboardState): void {
    let vx = 0;
    let vy = 0;
    if (
      keyboard?.isDown("ArrowUp") ||
      keyboard?.isDown("KeyW") ||
      this.touch?.isDown("up")
    ) {
      vy = -THIEF_SPEED;
    }
    if (
      keyboard?.isDown("ArrowDown") ||
      keyboard?.isDown("KeyS") ||
      this.touch?.isDown("down")
    ) {
      vy = THIEF_SPEED;
    }
    if (
      keyboard?.isDown("ArrowLeft") ||
      keyboard?.isDown("KeyA") ||
      this.touch?.isDown("left")
    ) {
      vx = -THIEF_SPEED;
    }
    if (
      keyboard?.isDown("ArrowRight") ||
      keyboard?.isDown("KeyD") ||
      this.touch?.isDown("right")
    ) {
      vx = THIEF_SPEED;
    }
    this.setMovement(vx, vy);
    const touchStealPressed = this.touch?.consumeStealPress();
    if (
      touchStealPressed ||
      keyboard?.wasPressed("Space") ||
      keyboard?.wasPressed("KeyE")
    ) {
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

    this.world.each(
      [Position, Sprite],
      (_, position, sprite) => {
        if (!sprite.ready) return;

        sprite.render(
          ctx,
          position.x - sprite.width / 2,
          position.y - sprite.height / 2,
        );
      },
      { without: [SinkAnimation] },
    );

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

    this.world.each(
      [SinkAnimation, Sprite, Position],
      (_, animation, sprite, position) => {
        const remaining = animation.remaining / animation.duration;
        const visibleHeight = Math.round(sprite.height * remaining);
        const offsetY = sprite.height - visibleHeight;
        const x = position.x - sprite.width / 2;
        const y = position.y - sprite.height / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, sprite.width, sprite.height);
        ctx.clip();
        sprite.render(ctx, x, y + offsetY);
        ctx.restore();
      },
    );

    if (this.phase === "playing") {
      this.renderStealIndicator(ctx);
    }
  }

  private renderStealIndicator(ctx: CanvasRenderingContext2D): void {
    const thiefPosition = this.world.get(this.thief, Position)!;
    const target = this.findStealTarget(thiefPosition);
    if (!target) return;

    const size = this.world.get(target.entity, Size);
    const sprite = this.world.get(target.entity, Sprite);
    const width = Math.max(size?.w ?? 0, sprite?.ready ? sprite.width : 8);
    const height = Math.max(size?.h ?? 0, sprite?.ready ? sprite.height : 8);

    drawStealIndicator(
      ctx,
      thiefPosition,
      { position: target.position, width, height },
      this.width,
      this.height,
    );
  }

  private setMovement(vx: number, vy: number): void {
    const m = this.world.get(this.thief, Movement);
    m!.vx = vx;
    m!.vy = vy;
  }

  private findStealTarget(thiefPosition: Position): StealTarget | undefined {
    let target: StealTarget | undefined;
    this.world.each([Position], (entity, position) => {
      const inRange = distance(thiefPosition, position) < THEFT_RADIUS;
      if (entity === this.thief || !inRange) return;

      const components = getStealableComponents(this.world, entity);
      if (components.length === 0) return;

      target = { entity, position, components };
      return World.BREAK;
    });
    return target;
  }

  private steal(): void {
    const thiefPosition = this.world.get(this.thief, Position)!;
    const target = this.findStealTarget(thiefPosition);
    if (!target) return;

    const { entity, components } = target;
    const stolenComponent =
      components[Math.floor(Math.random() * components.length)];
    this.world.remove(entity, stolenComponent);
    this.world.add(this.thief, stolenComponent);
  }
}
