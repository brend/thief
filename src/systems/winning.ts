import { Entity, World } from "@waldrumpus/orb";
import { overlaps } from "../geometry";
import { Position, Goal, Size } from "../components";

export function thiefTouchesGoal(world: World, thief: Entity): boolean {
  let thiefPosition = world.get(thief, Position);
  let thiefSize = world.get(thief, Size);

  if (!(thiefPosition && thiefSize)) {
    throw new Error("unable to obtain thief's properties");
  }

  const goals = world.query([Position, Size, Goal]);

  return goals.some(([_, goalPosition, goalSize]) =>
    overlaps(thiefPosition, thiefSize, goalPosition, goalSize),
  );
}
