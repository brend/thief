import { stealable } from "./stealable";
import { PixelsPerSecond, RadiansPerSecond, Seconds } from "./units";

export class Position {
  constructor(
    public x = 0,
    public y = 0,
  ) {}
}

export class Size {
  constructor(
    public w = 0,
    public h = 0,
  ) {}
}

export class Movement {
  constructor(
    public vx: PixelsPerSecond = 0,
    public vy: PixelsPerSecond = 0,
  ) {}
}

export class Orbit {
  public angle = 0;
  constructor(
    public center: Position,
    public radius: number,
    public angularSpeed: RadiansPerSecond,
  ) {}
}

export class Sinewave {
  constructor(
    public amplitude: number,
    frequency: number,
  ) {}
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

export class Wall {}

export class Goal {}
