import { World } from "@waldrumpus/orb";
import { Orbit, Ethereal, Movement, Position, Size, Wall } from "../components";
import { overlaps } from "../geometry";

export function updateMovement(world: World, dt: number): void {
  const walls: { position: Position; size: Size }[] = [];

  world.each([Position, Size, Wall], (_, position, size) => {
    walls.push({ position, size });
  });

  // Ethereal entities move freely
  world.each([Position, Movement, Ethereal], (e, position, movement) => {
    const orbit = world.get(e, Orbit);
    const { dx, dy } = desiredDisplacement(position, movement, dt, orbit);
    position.x += dx;
    position.y += dy;
  });

  // Physical entities collide with walls
  world.each(
    [Position, Size, Movement],
    (e, position, size, movement) => {
      const orbit = world.get(e, Orbit);
      const { dx, dy } = desiredDisplacement(position, movement, dt, orbit);
      const collides = () =>
        walls.some((wall) => overlaps(position, size, wall.position, wall.size));

      const oldX = position.x;
      position.x += dx;
      if (collides()) position.x = oldX;

      const oldY = position.y;
      position.y += dy;
      if (collides()) position.y = oldY;
    },
    { without: [Ethereal] },
  );
}

function desiredDisplacement(
  position: Position,
  movement: Movement,
  dt: number,
  orbit?: Orbit,
) {
  if (!orbit) {
    return { dx: movement.vx * dt, dy: movement.vy * dt };
  }

  orbit.angle += orbit.angularSpeed * dt;

  const targetX = orbit.center.x + orbit.radius * Math.cos(orbit.angle);
  const targetY = orbit.center.y + orbit.radius * Math.sin(orbit.angle);

  return { dx: targetX - position.x, dy: targetY - position.y };
}
