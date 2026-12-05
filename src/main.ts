import { Engine } from "@waldrumpus/orb";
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
const scene = new GameScene(width, height, touch);
const engine = new Engine(width, height, scene, false, document.title, zoom);

engine.start();
