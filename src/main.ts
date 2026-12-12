import { Engine, World } from "@waldrumpus/orb";
import { GameScene } from "./GameScene";
import { TouchControls } from "./TouchControls";

const width = 320;
const height = 180;
const zoom = 3.5;
const touch = new TouchControls(
  document.querySelector<HTMLElement>("#touch-controls")!,
  document.querySelector<HTMLElement>("#direction-pad")!,
  document.querySelector<HTMLButtonElement>("#steal-button")!,
);
const world = new World();
const scene = new GameScene(width, height, world, touch);
const engine = new Engine(width, height, scene, document.title, zoom);
engine.debug.watchWorld(world);
engine.debug.show();
engine.start();
