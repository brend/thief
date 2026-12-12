import { Entity, World } from "@waldrumpus/orb";
import { Position } from "../components";
import { distance } from "../geometry";
import { getStealableComponents } from "../stealable";

const THEFT_RADIUS = 20;

type StealTarget = {
  entity: Entity;
  position: Position;
  components: object[];
};

export function findStealTarget(
  world: World,
  thief: Entity,
  thiefPosition: Position,
): StealTarget | undefined {
  let target: StealTarget | undefined;
  world.each([Position], (entity, position) => {
    const inRange = distance(thiefPosition, position) < THEFT_RADIUS;
    if (entity === thief || !inRange) return;

    const components = getStealableComponents(world, entity);
    if (components.length === 0) return;

    target = { entity, position, components };
    return World.BREAK;
  });
  return target;
}

export function steal(world: World, thief: Entity): void {
  const thiefPosition = world.get(thief, Position)!;
  const target = findStealTarget(world, thief, thiefPosition);
  if (!target) return;

  const { entity, components } = target;
  const stolenComponent =
    components[Math.floor(Math.random() * components.length)];
  world.remove(entity, stolenComponent);
  world.add(thief, stolenComponent);
}
