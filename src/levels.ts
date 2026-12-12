import { World, Entity } from "@waldrumpus/orb";
import {
  thief,
  wall,
  ghost,
  goal,
  water,
  bug,
  monsterGenerator,
  parrot,
} from "./entities";

const height = 180;
const wallThickness = 4;

export interface LevelDefinition {
  name: string;
  build(world: World): Entity;
}

export const levels: LevelDefinition[] = [
  {
    name: "Ford",
    build(world) {
      const goalX = 200;
      const goalY = height / 2;
      goal(world, goalX, goalY);
      water(world, 100, 100);
      bug(world, 0, 100);
      monsterGenerator(world, 0, 100, parrot, 3);
      return thief(world, 40, goalY);
    },
  },
  {
    name: "Rectangle",
    build(world) {
      const goalX = 200;
      const goalY = height / 2;
      const wallLength = 60;
      goal(world, goalX, goalY);
      ghost(world, goalX, goalY);
      wall(world, goalX, goalY - wallLength / 2, wallLength, wallThickness);
      wall(world, goalX, goalY + wallLength / 2, wallLength, wallThickness);
      wall(world, goalX - wallLength / 2, goalY, wallThickness, wallLength);
      wall(world, goalX + wallLength / 2, goalY, wallThickness, wallLength);
      return thief(world, 40, goalY);
    },
  },
];
