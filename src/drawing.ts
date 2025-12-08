import p5, { p5InstanceExtensions } from 'p5';
import { Bumper, Flipper, SteelBall, WallSegment } from './models';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from './constants';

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

export function drawBumper(p: p5InstanceExtensions, bumper: Bumper) {
    p.push();
    p.noStroke();
    p.fill(180, 80, 200);
    p.circle(bumper.position.x, bumper.position.y, bumper.radius * 2);
    p.fill(240);
    p.circle(bumper.position.x, bumper.position.y, bumper.radius * 1.2);
    p.pop();
}

export function drawWallSegment(p: p5InstanceExtensions, wall: WallSegment) {
    p.push();
    p.stroke(120, 170, 220);
    p.strokeWeight(wall.thickness);
    p.line(wall.start.x, wall.start.y, wall.end.x, wall.end.y);
    p.pop();
}

type DrawableObject = SteelBall | Flipper | Bumper | WallSegment;

export function draw(p: p5InstanceExtensions, object: DrawableObject) {
    if (object instanceof SteelBall) {
        drawBall(p, object);
    } else if (object instanceof Flipper) {
        drawFlipper(p, object);
    } else if (object instanceof Bumper) {
        drawBumper(p, object);
    } else if (object instanceof WallSegment) {
        drawWallSegment(p, object);
    } else {
        throw new Error('Cannot draw unrecognized object');
    }
}

export function drawScore(p: p5InstanceExtensions, score: number) {
    p.push();
    p.translate(SCREEN_WIDTH - 40, SCREEN_HEIGHT - 20)
        .fill(230)
        .textFont('monospace')
        .textSize(10)
        .text(score, 0, 0);
    p.pop();
}
