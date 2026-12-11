import { Position, Size } from "./components";

export const unitSize = { w: 8, h: 8 };

export function distance(a: Position, b: Position): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function overlaps(
  pa: Position,
  sa: Size,
  pb: Position,
  sb: Size,
): boolean {
  return (
    Math.abs(pa.x - pb.x) < (sa.w + sb.w) / 2 &&
    Math.abs(pa.y - pb.y) < (sa.h + sb.h) / 2
  );
}

export function isInside(pa: Position, pb: Position, sb: Size): boolean {
  return Math.abs(pa.x - pb.x) < sb.w / 2 && Math.abs(pa.y - pb.y) < sb.h / 2;
}
