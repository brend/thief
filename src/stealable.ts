import { World, Entity } from "@waldrumpus/orb";

type ComponentType = new (...args: any[]) => object;

const stealableTypes = new Set<ComponentType>();

export function stealable(type: ComponentType): void {
  stealableTypes.add(type);
}

export function getStealableComponents(world: World, e: Entity): object[] {
  return [...stealableTypes]
    .map((type) => world.get(e, type))
    .filter((c) => c !== undefined);
}
