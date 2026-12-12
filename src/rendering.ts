import { Entity, Sprite, World } from "@waldrumpus/orb";
import { Ethereal, Position, SinkAnimation, Size, Style } from "./components";
import { Seconds } from "./units";
import { findStealTarget } from "./systems/stealing";
import { drawStealIndicator } from "./stealIndicator";

export function renderStyledEntities(
  ctx: CanvasRenderingContext2D,
  world: World,
): void {
  world.each([Position, Size, Style], (_, position, size, style) => {
    ctx.fillStyle = style.value;
    ctx.fillRect(
      position.x - size.w / 2,
      position.y - size.h / 2,
      size.w,
      size.h,
    );
  });
}

export function renderSprites(
  ctx: CanvasRenderingContext2D,
  world: World,
): void {
  world.each(
    [Position, Sprite],
    (_, position, sprite) => {
      if (!sprite.ready) return;

      sprite.render(
        ctx,
        position.x - sprite.width / 2,
        position.y - sprite.height / 2,
      );
    },
    { without: [SinkAnimation] },
  );
}

export function renderEtherealEffects(
  ctx: CanvasRenderingContext2D,
  world: World,
  elapsed: Seconds,
): void {
  world.each([Position, Size, Ethereal], (_, position, size) => {
    ctx.fillStyle = "rgba(200, 200, 255, 0.2)";
    const w = size.w * 1.5;
    const h = size.h * 1.5;
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate((elapsed * Math.PI) / 10);
    const scale = 1 + 0.1 * Math.sin(elapsed * 3);
    ctx.scale(scale, scale);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  });
}

export function renderSinkAnimations(
  ctx: CanvasRenderingContext2D,
  world: World,
): void {
  world.each(
    [SinkAnimation, Sprite, Position],
    (_, animation, sprite, position) => {
      const remaining = animation.remaining / animation.duration;
      const visibleHeight = Math.round(sprite.height * remaining);
      const offsetY = sprite.height - visibleHeight;
      const x = position.x - sprite.width / 2;
      const y = position.y - sprite.height / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, sprite.width, sprite.height);
      ctx.clip();
      sprite.render(ctx, x, y + offsetY);
      ctx.restore();
    },
  );
}

export function renderStealIndicator(
  ctx: CanvasRenderingContext2D,
  world: World,
  thief: Entity,
  sceneWidth: number,
  sceneHeight: number,
): void {
  const thiefPosition = world.get(thief, Position)!;
  const target = findStealTarget(world, thief, thiefPosition);
  if (!target) return;

  const size = world.get(target.entity, Size);
  const sprite = world.get(target.entity, Sprite);
  const width = Math.max(size?.w ?? 0, sprite?.ready ? sprite.width : 8);
  const height = Math.max(size?.h ?? 0, sprite?.ready ? sprite.height : 8);

  drawStealIndicator(
    ctx,
    thiefPosition,
    { position: target.position, width, height },
    sceneWidth,
    sceneHeight,
  );
}
