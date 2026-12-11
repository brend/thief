import { Entity, World } from "@waldrumpus/orb";
import { SinkAnimation, Effect } from "../components";

export function updateEffects(world: World, dt: number): void {
  const expiredEffects: Entity[] = [];

  world.each([SinkAnimation, Effect], (e, t) => {
    t.remaining -= dt;
    if (t.remaining <= 0) {
      expiredEffects.push(e);
    }
  });

  for (const e of expiredEffects) {
    world.destroy(e);
  }
}
