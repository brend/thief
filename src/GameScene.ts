import {
  Entity,
  KeyboardState,
  Sprite,
  World,
  type Scene,
} from "@waldrumpus/orb";
import { Effect, Movement, Position, SinkAnimation } from "./components";
import { updateMovement } from "./systems/movement";
import { updateGenerators } from "./systems/spawning";
import { thiefTouchesGoal } from "./systems/winning";
import { GamePhase } from "./phases";
import { levels } from "./levels";
import type { TouchControls } from "./TouchControls";
import { updateAnimations } from "./systems/animation";
import { updateSinking } from "./systems/hazards";
import { updateEffects } from "./systems/effects";
import { steal } from "./systems/stealing";
import {
  renderEtherealEffects,
  renderSinkAnimations,
  renderSprites,
  renderStealIndicator,
  renderStyledEntities,
} from "./rendering";
import { readInput } from "./input";

const THIEF_SPEED = 60;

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
    updateGenerators(this.world, dt);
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
    const input = readInput(keyboard, this.touch);

    this.setMovement(input.dx * THIEF_SPEED, input.dy * THIEF_SPEED);

    if (input.steal) {
      steal(this.world, this.thief);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    renderStyledEntities(ctx, this.world);
    renderSprites(ctx, this.world);
    renderEtherealEffects(ctx, this.world, this.elapsed);
    renderSinkAnimations(ctx, this.world);

    if (this.phase === "playing") {
      renderStealIndicator(
        ctx,
        this.world,
        this.thief,
        this.width,
        this.height,
      );
    }
  }

  private setMovement(vx: number, vy: number): void {
    const m = this.world.get(this.thief, Movement);
    m!.vx = vx;
    m!.vy = vy;
  }
}
