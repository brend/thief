import { World } from "@waldrumpus/orb";
import { Ethereal, Movement, Position, Size, Wall } from "../components";
import { overlaps } from "../geometry";

type WallBounds = { position: Position; size: Size };

export function updateMovement(world: World, dt: number): void {
  const walls: WallBounds[] = [];

  world.each([Position, Size, Wall], (_, position, size) => {
    walls.push({ position, size });
  });

  world.each([Position, Movement], (entity, position, movement) => {
    const ethereal = world.has(entity, Ethereal);
    const solidSize = ethereal ? undefined : world.get(entity, Size);
    if (!solidSize && !ethereal) return;

    if (solidSize) separateFromWalls(position, solidSize, walls);
    const target = movement.nextPosition(position, dt);
    position.x = solidSize ? sweepAxis(position, solidSize, "x", target.x, walls) : target.x;
    position.y = solidSize ? sweepAxis(position, solidSize, "y", target.y, walls) : target.y;
  });
}

function sweepAxis(
  position: Position,
  size: Size,
  axis: "x" | "y",
  target: number,
  walls: readonly WallBounds[],
): number {
  const start = position[axis];
  const direction = Math.sign(target - start);
  if (direction === 0) return start;

  const across = axis === "x" ? "y" : "x";
  const extent = axis === "x" ? "w" : "h";
  const acrossExtent = axis === "x" ? "h" : "w";

  for (const wall of walls) {
    const acrossGap = Math.abs(position[across] - wall.position[across]);
    if (acrossGap >= (size[acrossExtent] + wall.size[acrossExtent]) / 2) continue;

    // Expand the wall by the mover's half-size so its center stops at contact.
    const contact = wall.position[axis] - direction * (size[extent] + wall.size[extent]) / 2;
    if ((contact - start) * direction >= 0 && (target - contact) * direction > 0) {
      target = contact;
    }
  }

  return target;
}

function separateFromWalls(position: Position, size: Size, walls: readonly WallBounds[]): void {
  const overlapsWall = (point: Position) =>
    walls.some((wall) => overlaps(point, size, wall.position, wall.size));
  if (!overlapsWall(position)) return;

  // An entity can become solid while inside a wall. Find the nearest clear axis exit.
  let nearest: Position | undefined;
  let nearestDistance = Infinity;
  for (const wall of walls) {
    const halfWidth = (size.w + wall.size.w) / 2;
    const halfHeight = (size.h + wall.size.h) / 2;
    const exits = [
      new Position(wall.position.x - halfWidth, position.y),
      new Position(wall.position.x + halfWidth, position.y),
      new Position(position.x, wall.position.y - halfHeight),
      new Position(position.x, wall.position.y + halfHeight),
    ];
    for (const exit of exits) {
      const distance = Math.abs(exit.x - position.x) + Math.abs(exit.y - position.y);
      if (distance < nearestDistance && !overlapsWall(exit)) {
        nearest = exit;
        nearestDistance = distance;
      }
    }
  }

  if (nearest) {
    position.x = nearest.x;
    position.y = nearest.y;
  }
}
