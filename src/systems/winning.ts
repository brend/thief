import { World } from "@waldrumpus/orb";
import { overlaps } from "../geometry";
import { Position, Goal, Thief, Size } from "../components";

export function thiefTouchesGoal(world: World): boolean {
    let thiefPosition: Position | undefined;
    let thiefSize: Size | undefined;
    world.each([Position, Size, Thief], (_, position, size) => {
        thiefPosition = position;
        thiefSize = size;
        return World.BREAK;
    })

    if (!(thiefPosition && thiefSize)) {
        throw new Error("unable to find thief entity");
    }

    let touchesGoal = false;

    world.each([Position, Size, Goal], (_, goalPosition, goalSize) => {
        if (overlaps(thiefPosition!, thiefSize!, goalPosition, goalSize)) {
            touchesGoal = true;
            return World.BREAK;
        }
    })

    return touchesGoal;
}

export function updateGamePhase(world: World): void {
    if (thiefTouchesGoal(world)) {
        console.log("winning!!");
    }
};
