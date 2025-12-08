import p5, { p5InstanceExtensions } from 'p5';
import {
    Bumper,
    DropTarget,
    DropTargetSet,
    Flipper,
    SteelBall,
    WallSegment,
} from './models';
import {
    SCREEN_HEIGHT,
    SCREEN_WIDTH,
    DROP_TARGET_HIGHLIGHT_TIME,
} from './constants';
import { ScoringState } from './state';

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

export function drawDropTarget(p: p5InstanceExtensions, target: DropTarget) {
    p.push();
    p.noStroke();
    p.fill(target.isDown ? [70, 150, 220] : [235, 200, 60]);
    const h = target.isDown ? target.height * 0.4 : target.height;
    const yOffset = target.isDown ? target.height * 0.3 : 0;
    p.rectMode(p.CENTER);
    p.rect(target.position.x, target.position.y - yOffset, target.width, h, 2);
    p.pop();
}

export function drawDropTargetSetGlow(
    p: p5InstanceExtensions,
    set: DropTargetSet,
) {
    if (set.highlightTimer <= 0) return;
    const t = set.highlightTimer / DROP_TARGET_HIGHLIGHT_TIME;
    const targets = set.getTargets();
    if (targets.length === 0) return;
    const xs = targets.map((tgt) => tgt.position.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    let minY = Infinity;
    let maxY = -Infinity;
    targets.forEach((tgt) => {
        const h = tgt.isDown ? tgt.height * 0.4 : tgt.height;
        const centerY = tgt.position.y - (tgt.isDown ? tgt.height * 0.3 : 0);
        minY = Math.min(minY, centerY - h * 0.5);
        maxY = Math.max(maxY, centerY + h * 0.5);
    });
    const padding = 8;
    const w = maxX - minX + padding * 2;
    const h = maxY - minY + padding * 2;

    p.push();
    p.noStroke();
    p.fill(255, 230, 140, 120 * t);
    p.rectMode(p.CENTER);
    p.rect((minX + maxX) / 2, (minY + maxY) / 2, w, h, 4);
    p.pop();
}

type DrawableObject = SteelBall | Flipper | Bumper | WallSegment | DropTarget;

export function draw(p: p5InstanceExtensions, object: DrawableObject) {
    if (object instanceof SteelBall) {
        drawBall(p, object);
    } else if (object instanceof Flipper) {
        drawFlipper(p, object);
    } else if (object instanceof Bumper) {
        drawBumper(p, object);
    } else if (object instanceof WallSegment) {
        drawWallSegment(p, object);
    } else if (object instanceof DropTarget) {
        drawDropTarget(p, object);
    } else {
        throw new Error('Cannot draw unrecognized object');
    }
}

export function drawScore(p: p5InstanceExtensions, scoring: ScoringState) {
    p.push();
    p.translate(SCREEN_WIDTH - 40, SCREEN_HEIGHT - 20)
        .fill(230)
        .textFont('monospace')
        .textSize(10)
        .text(scoring.score, 0, 0);
    const scoringEvents = scoring.scoringEvents.getEvents();
    for (
        let i = scoringEvents.length;
        i > Math.max(scoringEvents.length - 2, 0);
        i -= 1
    ) {
        const event = scoringEvents[i - 1];
        p.translate(0, -14).text(`+${event}`, 0, 0);
    }
    p.pop();
}
