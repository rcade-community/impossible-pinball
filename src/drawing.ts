import { p5InstanceExtensions } from 'p5';
import { Flipper, SteelBall } from './models';

export function drawBall(p: p5InstanceExtensions, ball: SteelBall) {
    const { x, y } = ball.position;
    const { height, width } = ball.size;
    p.noStroke().ellipse(x, y, width, height);
}

export function drawFlipper(p: p5InstanceExtensions, flipper: Flipper) {
    p.push();
    const { angle, pivot, handedness, length, thickness } = flipper;
    p.translate(pivot.x, pivot.y);
    p.rotate(angle);

    // Body
    p.noStroke();
    p.fill(220);

    const r = thickness * 0.5;
    const y = -thickness / 2;

    if (handedness === 'left') {
        p.rect(0, y, length, thickness, r);
        p.circle(length, 0, thickness);
    } else {
        p.rect(-length, y, length, thickness, r);
        p.circle(-length, 0, thickness);
    }

    // Pivot cap
    p.fill(180);
    p.circle(0, 0, thickness * 0.9);

    p.pop();
}

type DrawableObject = SteelBall | Flipper;

export function draw(p: p5InstanceExtensions, object: DrawableObject) {
    if (object instanceof SteelBall) {
        drawBall(p, object);
    } else if (object instanceof Flipper) {
        drawFlipper(p, object);
    }
}
