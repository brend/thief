import type { KeyboardState } from "@waldrumpus/orb";
import type { TouchControls } from "./TouchControls";

export type PlayerInput = {
  dx: number;
  dy: number;
  steal: boolean;
};

export function readInput(
  keyboard?: KeyboardState,
  touch?: TouchControls,
): PlayerInput {
  const up =
    keyboard?.isDown("ArrowUp") ||
    keyboard?.isDown("KeyW") ||
    touch?.isDown("up");

  const down =
    keyboard?.isDown("ArrowDown") ||
    keyboard?.isDown("KeyS") ||
    touch?.isDown("down");

  const left =
    keyboard?.isDown("ArrowLeft") ||
    keyboard?.isDown("KeyA") ||
    touch?.isDown("left");

  const right =
    keyboard?.isDown("ArrowRight") ||
    keyboard?.isDown("KeyD") ||
    touch?.isDown("right");

  const steal =
    touch?.consumeStealPress() ||
    keyboard?.wasPressed("Space") ||
    keyboard?.wasPressed("KeyE") ||
    false;

  return {
    dx: right ? 1 : left ? -1 : 0,
    dy: down ? 1 : up ? -1 : 0,
    steal,
  };
}
