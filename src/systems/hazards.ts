import { Entity, Sprite, World } from "@waldrumpus/orb";
import { Grounded, Position, Sink } from "../components";
import { isInside, overlaps, unitSize } from "../geometry";

export function updateSinking(world: World): Set<Entity> {
  const sinks = world.query([Position, Sink]);
  if (sinks.length === 0) {
    return new Set();
  }
  const groundedEntities = world.query([Position, Grounded]);
  const sunken = new Set<Entity>();

  for (const [entity, entityPosition] of groundedEntities) {
    for (const [_, sinkPosition] of sinks) {
      if (isInside(entityPosition, sinkPosition, unitSize)) {
        sunken.add(entity);
      }
    }
  }

  return sunken;
}
