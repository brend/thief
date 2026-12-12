import type { World } from "@waldrumpus/orb";
import { MonsterGenerator, Position } from "../components";
import type { Seconds } from "../units";

export function updateGenerators(world: World, dt: Seconds): void {
  for (const [, position, generator] of world.query([Position, MonsterGenerator])) {
    generator.elapsed += dt;
    while (generator.elapsed >= generator.interval) {
      generator.elapsed -= generator.interval;
      generator.spawn(world, position.x, position.y);
    }
  }
}
