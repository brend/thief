import { Sprite, World } from "@waldrumpus/orb";

export function updateAnimations(world: World, dt: number) {
  world.each([Sprite], (_, sprite) => {
    sprite.update(dt);
  });
}
