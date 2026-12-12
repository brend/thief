import { Entity, Sprite, World } from "@waldrumpus/orb";
import {
  Ethereal,
  Flying,
  Goal,
  Grounded,
  type MonsterFactory,
  MonsterGenerator,
  Movement,
  Position,
  Sinewave,
  Sink,
  Size,
  Style,
  Thief,
  Wall,
} from "./components";
import type { Seconds } from "./units";

export function monsterGenerator(
  world: World,
  x: number,
  y: number,
  spawn: MonsterFactory,
  interval: Seconds,
): Entity {
  return world.create(
    new Position(x, y),
    new MonsterGenerator(spawn, interval),
  );
}

export function thief(world: World, x: number, y: number): Entity {
  return world.create(
    new Thief(),
    new Position(x, y),
    new Size(8, 8),
    new Movement(),
    new Sprite("assets/thief.png"),
    new Grounded(),
  );
}

export function ghost(
  world: World,
  x: number,
  y: number,
  movement = new Movement(
    0,
    0,
    new Sinewave(new Position(x, y), 60, 2, 0, "x"),
  ),
): Entity {
  return world.create(
    new Position(x, y),
    new Size(6, 6),
    movement,
    new Ethereal(),
    new Sprite("assets/ghost.png"),
  );
}

export function bug(
  world: World,
  x: number,
  y: number,
  movement = new Movement(32, 0),
): Entity {
  return world.create(
    new Position(x, y),
    new Size(6, 6),
    movement,
    new Sprite("assets/bug.png", 3),
    new Grounded(),
  );
}

export function parrot(
  world: World,
  x: number,
  y: number,
  movement = new Movement(32, 0),
): Entity {
  return world.create(
    new Position(x, y),
    new Size(6, 6),
    movement,
    new Sprite("assets/parrot.png", 2),
    new Flying(),
  );
}

export function flame(world: World, x: number, y: number): Entity {
  return world.create(
    new Position(x, y),
    new Size(6, 6),
    new Sprite("assets/flame.png", 3),
  );
}

export function water(world: World, x: number, y: number): Entity {
  return world.create(
    new Position(x, y),
    new Size(6, 6),
    new Sprite("assets/water.png"),
    new Sink(),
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
