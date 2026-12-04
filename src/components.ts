import { stealable } from "./stealable";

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
    public vx = 0,
    public vy = 0,
  ) {}
}

export class CircularMovement {
  public angle = 0;
  constructor(
    public center: Position,
    public radius: number,
    public angularSpeed: number,
  ) {}
}

export class Style {
  constructor(public value = "white") {}
}

export class Thief {}

@stealable
export class Ethereal {}

export class Wall {}

export class Goal {}
