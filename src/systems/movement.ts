import { World } from "@waldrumpus/orb";
import { CircularMovement, Ethereal, Movement, Position, Size, Wall } from "../components";
import { overlaps } from "../geometry";

export function updateMovement(world: World, dt: number): void {
  const walls: { position: Position; size: Size }[] = [];

  world.each([Position, Size, Wall], (_, position, size) => {
    walls.push({ position, size });
  });

  // Ethereal entities move freely
  world.each([Position, Movement, Ethereal], (e, position, movement) => {
    const orbit = world.get(e, CircularMovement);
    const { dx, dy } = desiredDisplacement(position, movement, dt, orbit);
    position.x += dx;
    position.y += dy;
  });


  // Physical entities collide with walls
  world.each(
    [Position, Size, Movement],
    (_, p, s, m) => {
      const collides = () =>
        walls.some((w) => overlaps(p, s, w.position, w.size));

      const oldX = p.x;
      p.x += m.vx * dt;
      if (collides()) p.x = oldX;

      const oldY = p.y;
      p.y += m.vy * dt;
      if (collides()) p.y = oldY;
    },
    { without: [Ethereal] },
  );
}

function desiredDisplacement(
  position: Position,
  movement: Movement,
  dt: number,
  orbit?: CircularMovement,
) {
  if (!orbit) {
    return { dx: movement.vx * dt, dy: movement.vy * dt };
  }

  orbit.angle += orbit.angularSpeed * dt;

  const targetX = orbit.center.x + orbit.radius * Math.cos(orbit.angle);
  const targetY = orbit.center.y + orbit.radius * Math.sin(orbit.angle);

  return { dx: targetX - position.x, dy: targetY - position.y };
}
