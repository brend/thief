import type { Position } from "./components";

const GOLD = "#ffd36e";
const BACKGROUND = "#172036";

type TargetBounds = {
  position: Position;
  width: number;
  height: number;
};

export function drawStealIndicator(
  ctx: CanvasRenderingContext2D,
  thief: Position,
  target: TargetBounds,
  sceneWidth: number,
  sceneHeight: number,
): void {
  const targetX = Math.round(target.position.x) + 0.5;
  const targetY = Math.round(target.position.y) + 0.5;
  const halfWidth = Math.ceil(target.width / 2) + 2;
  const halfHeight = Math.ceil(target.height / 2) + 2;
  const arm = 2;

  ctx.save();
  ctx.beginPath();
  for (const side of [-1, 1]) {
    for (const vertical of [-1, 1]) {
      const cornerX = targetX + side * halfWidth;
      const cornerY = targetY + vertical * halfHeight;
      ctx.moveTo(cornerX, cornerY - vertical * arm);
      ctx.lineTo(cornerX, cornerY);
      ctx.lineTo(cornerX - side * arm, cornerY);
    }
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = BACKGROUND;
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = GOLD;
  ctx.stroke();

  const width = 10;
  const height = 9;
  const gap = 7;
  const x = Math.max(0, Math.min(sceneWidth - width, Math.round(thief.x) - width / 2));
  const centerY = Math.round(thief.y);
  const above = centerY - gap - height;
  const below = centerY + gap;
  const coversBrackets =
    x < targetX + halfWidth + 1 &&
    x + width > targetX - halfWidth - 1 &&
    above < targetY + halfHeight + 1 &&
    above + height > targetY - halfHeight - 1;
  const y = (above < 0 || coversBrackets) && below + height <= sceneHeight ? below : above;
  drawKeycap(ctx, x, y, width, height);
  ctx.restore();
}

function drawKeycap(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number): void {
  ctx.fillStyle = GOLD;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(x + 1, y + 1, width - 2, height - 2);

  ctx.fillStyle = GOLD;
  ctx.fillRect(x + 4, y + 2, 1, 5);
  for (const row of [2, 4, 6]) {
    ctx.fillRect(x + 5, y + row, 2, 1);
  }
}
