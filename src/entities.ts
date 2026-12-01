import { Entity, World } from "@waldrumpus/orb";
import { Ethereal, Movement, Position, Size, Style } from "./components";

export function createThief(world: World): Entity {
  return world.create(
    new Position(160, 60),
    new Size(8, 8),
    new Style("green"),
    new Movement(),
  );
}

export function createGhost(world: World): Entity {
  return world.create(
    new Position(190, 60),
    new Size(8, 8),
    new Style("darkblue"),
    new Ethereal(),
  );
}
