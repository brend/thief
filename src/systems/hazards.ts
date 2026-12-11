import { World } from "@waldrumpus/orb";
import { Grounded, Position, Sink } from "../components";
import { overlaps, unitSize } from "../geometry";

export function updateSinking(world: World): void {
  const sinks = world.query([Position, Sink]);
  if (sinks.length === 0) {
    return;
  }
  const groundedEntities = world.query([Position, Grounded]);

  for (const [entity, entityPosition] of groundedEntities) {
    for (const [_, sinkPosition] of sinks) {
      if (overlaps(entityPosition, unitSize, sinkPosition, unitSize)) {
        // this guy just sank
        console.log("this guy just sank:", entity);
      }
    }
  }
}
