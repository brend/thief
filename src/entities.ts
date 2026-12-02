import { Entity, World } from "@waldrumpus/orb";
import { Ethereal, Goal, Movement, Position, Size, Style, Thief, Wall } from "./components";

export function createThief(world: World): Entity {
  return world.create(
    new Thief(),
    new Position(100, 60),
    new Size(8, 8),
    new Style("green"),
    new Movement(),
  );
}

export function createGhost(world: World): Entity {
  return world.create(
    new Position(190, 60),
    new Size(8, 8),
    new Movement(-10, 0),
    new Style("darkblue"),
    new Ethereal(),
  );
}

export function createWall(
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

export function createGoal(
  world: World,
  x: number,
  y: number,
): Entity {
  return world.create(
    new Position(x, y),
    new Size(4, 4),
    new Style("#ffb10a"),
    new Goal(),
  );
}