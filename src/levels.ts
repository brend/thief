import { World, Entity } from "@waldrumpus/orb";
import { thief, wall, ghost, goal, flame } from "./entities";

const width = 320;
const height = 180;
const wallThickness = 4;

export interface LevelDefinition {
  name: string;
  build(world: World): Entity;
}

export const levels: LevelDefinition[] = [
  {
    name: "Rectangle",
    build(world) {
      const goalX = 200;
      const goalY = height / 2;
      goal(world, goalX, goalY);
      ghost(world, goalX, goalY);
      wall(world, goalX, goalY - 40, 80, wallThickness);
      wall(world, goalX, goalY + 40, 80, wallThickness);
      wall(world, goalX - 40, goalY, wallThickness, 80);
      wall(world, goalX + 40, goalY, wallThickness, 80);
      return thief(world, 40, goalY);
    },
  },
  {
    name: "Melty",
    build(world) {
      const goalX = 200;
      const goalY = height / 2;
      goal(world, goalX, goalY);
      flame(world, 100, 100);
      return thief(world, 40, goalY);
    },
  },
];
