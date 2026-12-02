import { World } from "@waldrumpus/orb";
import { Ethereal, Movement, Position, Size, Wall } from "../components";
import { overlaps } from "../geometry";

export function updateMovement(world: World, dt: number): void {
    const walls: {position: Position, size: Size}[] = [];

    world.each([Position, Size, Wall], (_, position, size) => {
        walls.push({position, size});
    });

    // Ethereal entities move freely
    world.each([Position, Movement, Ethereal], (_, position, movement) => {
        position.x += movement.vx * dt;
        position.y += movement.vy * dt;
    });

    // Physical entities collide with walls
    world.each([Position, Size, Movement], (_, p, s, m) => {
        const collides = () => walls.some(w => overlaps(p, s, w.position, w.size));

        const oldX = p.x;
        p.x += m.vx * dt;
        if (collides()) p.x = oldX;

        const oldY = p.y;
        p.y += m.vy * dt;
        if (collides()) p.y = oldY;
    }, {without: [Ethereal]});
}