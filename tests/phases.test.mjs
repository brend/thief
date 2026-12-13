import assert from "node:assert/strict";
import { after, test } from "node:test";
import { World } from "@waldrumpus/orb";
import { createServer } from "vite";

// Use the game's TypeScript transform without opening a browser or HTTP port.
const vite = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { GameScene } = await vite.ssrLoadModule("/src/GameScene.ts");
const { levels } = await vite.ssrLoadModule("/src/levels.ts");
const { thief, water, goal, monsterGenerator, bug, ghost } = await vite.ssrLoadModule("/src/entities.ts");

globalThis.Image = class {
  width = 8;
  height = 8;
  set src(path) {
    this.path = path;
    this.onload();
  }
};

async function setup(t, ...tiles) {
  t.mock.method(levels[0], "build", (world) => {
    for (const tile of tiles) tile(world, 20, 20);
    return thief(world, 20, 20);
  });
  const scene = new GameScene(320, 180, new World());
  scene.update(1 / 60);
  await new Promise((resolve) => setImmediate(resolve)); // Let sprite images load.
  return scene;
}

function rendered(scene) {
  const sprites = [];
  const stack = [];
  let path, clip;
  scene.render({
    save() { stack.push(clip); },
    restore() {
      assert.ok(stack.length > 0);
      clip = stack.pop();
    },
    beginPath() { path = undefined; },
    rect(x, y, width, height) { path = { x, y, width, height }; },
    clip() { clip = path; },
    drawImage(image, sx, sy, sw, sh, x, y) {
      sprites.push({ path: image.path, x, y, clip });
    },
  });
  assert.equal(stack.length, 0, "renderer must restore the canvas state");
  return sprites;
}

function messages(scene) {
  return rendered(scene).filter(s => s.path.startsWith("assets/you-")).map(s => s.path);
}

for (const [tile, outcome] of [[goal, "won"], [water, "lost"]]) {
  test(outcome + " shows one message and stops gameplay", async (t) => {
    const scene = await setup(t, tile);
    const expected = ["assets/you-" + outcome + ".png"];
    assert.deepEqual(messages(scene), expected);
    const keyboard = {
      isDown: key => {
        assert.notEqual(key, "ArrowRight", "movement input still polled");
        return false;
      },
      wasPressed: () => false,
    };
    for (let i = 0; i < 10; i++) scene.update(1 / 60, keyboard);
    assert.deepEqual(messages(scene), expected);
  });
}

test("sinking takes precedence over reaching the goal", async (t) => {
  const scene = await setup(t, water, goal);
  assert.deepEqual(messages(scene), ["assets/you-lost.png"]);
});

test("overlapping water produces only one defeat message", async (t) => {
  const scene = await setup(t, water, water);
  assert.deepEqual(messages(scene), ["assets/you-lost.png"]);
});

test("the sinking effect replaces the original thief sprite", async (t) => {
  const scene = await setup(t, water);
  const thieves = rendered(scene).filter(s => s.path === "assets/thief.png");
  assert.equal(thieves.length, 1);
});

test("sinking keeps the waterline fixed while the sprite descends", async (t) => {
  const scene = await setup(t, water);
  const sprite = () => rendered(scene).find(s => s.path === "assets/thief.png");
  const start = sprite();
  assert.deepEqual(start.clip, { x: 16, y: 16, width: 8, height: 8 });
  for (const offset of [2, 4, 6]) {
    scene.update(0.25);
    const frame = sprite();
    assert.deepEqual(frame.clip, start.clip);
    assert.equal(frame.y, start.clip.y + offset);
  }
});

test("sinking continues in defeat and leaves no thief behind", async (t) => {
  const scene = await setup(t, water);
  const thiefRows = () => rendered(scene)
    .filter(sprite => sprite.path === "assets/thief.png")
    .map(sprite => sprite.y);
  const start = Math.max(...thiefRows());
  scene.update(0.5);
  assert.ok(thiefRows().some(y => y > start), "the sinking sprite should descend");
  scene.update(0.5);
  assert.deepEqual(thiefRows(), []);
  assert.deepEqual(messages(scene), ["assets/you-lost.png"]);
});

test("generators spawn fresh monsters on independent schedules", async (t) => {
  const bugs = [];
  const ghosts = [];
  const record = (factory, entities) => (world, x, y) => {
    assert.deepEqual([x, y], [40, 60]);
    const entity = factory(world, x, y);
    entities.push(entity);
    return entity;
  };
  const scene = await setup(t, world => {
    monsterGenerator(world, 40, 60, record(bug, bugs), 1);
    monsterGenerator(world, 40, 60, record(ghost, ghosts), 2);
  });
  scene.update(0.5);
  assert.equal(bugs.length, 0);
  scene.update(0.5);
  assert.equal(bugs.length, 1);
  assert.equal(ghosts.length, 0);
  scene.update(2.5);
  assert.equal(bugs.length, 3);
  assert.equal(ghosts.length, 1);
  scene.update(0.5);
  assert.equal(bugs.length, 4);
  assert.equal(ghosts.length, 2);
  assert.equal(new Set([...bugs, ...ghosts]).size, 6);
});

test("generators stop after victory", async (t) => {
  const scene = await setup(t, goal, world =>
    monsterGenerator(world, 40, 60, () => assert.fail("spawned after victory"), 1));
  scene.update(2);
});

test("generators reject invalid intervals", async (t) => {
  await setup(t, world => {
    for (const interval of [0, -1, Infinity, NaN]) {
      assert.throws(() => monsterGenerator(world, 40, 60, bug, interval), RangeError);
    }
  });
});
