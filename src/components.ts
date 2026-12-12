import type { Entity, World } from "@waldrumpus/orb";
import { stealable } from "./stealable";
import { PixelsPerSecond, RadiansPerSecond, Seconds } from "./units";

export class Position {
  constructor(
    public x = 0,
    public y = 0,
  ) {}

  copy(): Position {
    return new Position(this.x, this.y);
  }
}

export type MonsterFactory = (world: World, x: number, y: number) => Entity;

export class MonsterGenerator {
  elapsed: Seconds = 0;

  constructor(
    public readonly spawn: MonsterFactory,
    public readonly interval: Seconds,
  ) {
    if (!Number.isFinite(interval) || interval <= 0) {
      throw new RangeError("Spawn interval must be finite and positive");
    }
  }
}

export class Size {
  constructor(
    public w = 0,
    public h = 0,
  ) {}
}

export interface Trajectory {
  positionAt(elapsed: Seconds): Position;
}

export class Movement {
  private elapsed: Seconds = 0;

  constructor(
    public vx: PixelsPerSecond = 0,
    public vy: PixelsPerSecond = 0,
    public readonly trajectory?: Trajectory,
  ) {}

  nextPosition(position: Position, dt: Seconds): Position {
    if (this.trajectory) {
      this.elapsed += dt;
      return this.trajectory.positionAt(this.elapsed);
    }

    return new Position(position.x + this.vx * dt, position.y + this.vy * dt);
  }
}

export class Orbit implements Trajectory {
  constructor(
    public center: Position,
    public radius: number,
    public angularSpeed: RadiansPerSecond,
  ) {}

  positionAt(elapsed: Seconds): Position {
    const angle = this.angularSpeed * elapsed;
    return new Position(
      this.center.x + this.radius * Math.cos(angle),
      this.center.y + this.radius * Math.sin(angle),
    );
  }
}

export class Sinewave implements Trajectory {
  constructor(
    public origin: Position,
    public amplitude: number,
    public angularSpeed: RadiansPerSecond,
    public forwardSpeed: PixelsPerSecond = 0,
    public oscillationAxis: "x" | "y" = "y",
  ) {}

  positionAt(elapsed: Seconds): Position {
    const oscillation = this.amplitude * Math.sin(this.angularSpeed * elapsed);
    const forward = this.forwardSpeed * elapsed;
    if (this.oscillationAxis === "x") {
      return new Position(this.origin.x + oscillation, this.origin.y + forward);
    }
    return new Position(this.origin.x + forward, this.origin.y + oscillation);
  }
}

export class Path {
  public stops: Position[];
  public rest: Seconds = 0.5;
  constructor(start: Position, ...stops: Position[]) {
    this.stops = [start, ...stops];
  }
}

export class Style {
  constructor(public value = "white") {}
}

export class Thief {}

@stealable
export class Ethereal {}

// Impassable, unless Ethereal
export class Wall {}

export class Goal {}

// Anything that walks or sits on the ground
export class Grounded {}

@stealable
export class Flying {}

// Sink will cause Grounded entities to sink, like in water
export class Sink {}

// A special effect that does not interact with the world
export class Effect {}

export class SinkAnimation {
  public remaining: Seconds;
  constructor(public duration: Seconds) {
    this.remaining = duration;
  }
}
