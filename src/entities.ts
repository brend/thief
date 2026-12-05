import { Entity, Sprite, World } from "@waldrumpus/orb";
import {
  Ethereal,
  Goal,
  Movement,
  Position,
  Sinewave,
  Size,
  Style,
  Thief,
  Wall,
} from "./components";

export function thief(world: World, x: number, y: number): Entity {
  return world.create(
    new Thief(),
    new Position(x, y),
    new Size(8, 8),
    new Movement(),
    new Sprite("assets/thief.png"),
  );
}

export function ghost(
  world: World,
  x: number,
  y: number,
  movement = new Movement(0, 0, new Sinewave(new Position(x, y), 60, 2, 0, "x")),
): Entity {
  return world.create(
    new Position(x, y),
    new Size(6, 6),
    movement,
    new Ethereal(),
    new Sprite("assets/ghost.png"),
  );
}

export function flame(world: World, x: number, y: number): Entity {
  return world.create(
    new Position(x, y),
    new Size(6, 6),
    new Sprite("assets/flame.png", 3),
  );
}

export function wall(
  world: World,
  x: number,
  y: number,
  w: number,
  h: number,
): Entity {
  return world.create(
    new Position(x, y),
    new Size(w, h),
    new Style("#DDD"),
    new Wall(),
  );
}

export function goal(world: World, x: number, y: number): Entity {
  return world.create(
    new Position(x, y),
    new Size(4, 4),
    new Goal(),
    new Sprite("assets/flag.png"),
  );
}
