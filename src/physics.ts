import {
    Bumper,
    Flipper,
    StationarySegment,
    SteelBall,
    WallSegment,
} from './models';
import { DEFAULT_FLIPPER_RESTITUTION } from './constants';

type Point = { x: number; y: number };

function closestPointOnSegment(a: Point, b: Point, p: Point): Point {
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const abLenSq = abx * abx + aby * aby;
    if (abLenSq === 0) return { ...a };

    const apx = p.x - a.x;
    const apy = p.y - a.y;
    let t = (apx * abx + apy * aby) / abLenSq;
    t = Math.max(0, Math.min(1, t));

    return {
        x: a.x + abx * t,
        y: a.y + aby * t,
    };
}

export function resolveBallFlipperCollision(
    ball: SteelBall,
    flipper: Flipper,
): boolean {
    const segment = flipper.getSegment();
    const ballRadius = ball.size.width * 0.5;
    const flipperRadius = flipper.thickness * 0.5;
    const maxDistance = ballRadius + flipperRadius;

    const closest = closestPointOnSegment(segment.a, segment.b, ball.position);
    const dx = ball.position.x - closest.x;
    const dy = ball.position.y - closest.y;
    const distanceSq = dx * dx + dy * dy;

    if (distanceSq > maxDistance * maxDistance) {
        return false;
    }

    const distance = Math.sqrt(distanceSq) || 0.0001;
    const normal = { x: dx / distance, y: dy / distance };
    const penetration = maxDistance - distance;

    // Push the ball out of the flipper capsule along the collision normal.
    ball.position.x += normal.x * penetration;
    ball.position.y += normal.y * penetration;

    // Reflect velocity across the collision normal with some restitution.
    const { vx, vy } = ball.velocity;
    const vn = vx * normal.x + vy * normal.y;
    if (vn < 0) {
        const bounce = (1 + DEFAULT_FLIPPER_RESTITUTION) * vn;
        ball.velocity.vx = vx - bounce * normal.x;
        ball.velocity.vy = vy - bounce * normal.y;
    }

    return true;
}

export function resolveBallBumperCollision(ball: SteelBall, bumper: Bumper) {
    const dx = ball.position.x - bumper.position.x;
    const dy = ball.position.y - bumper.position.y;
    const ballRadius = ball.size.width * 0.5;
    const maxDistance = ballRadius + bumper.radius;
    const distanceSq = dx * dx + dy * dy;

    if (distanceSq > maxDistance * maxDistance) {
        return false;
    }

    const distance = Math.sqrt(distanceSq) || 0.0001;
    const normal = { x: dx / distance, y: dy / distance };
    const penetration = maxDistance - distance;

    ball.position.x += normal.x * penetration;
    ball.position.y += normal.y * penetration;

    const { vx, vy } = ball.velocity;
    const vn = vx * normal.x + vy * normal.y;
    if (vn < 0) {
        const restitution = bumper.bounciness;
        const bounce = (1 + restitution) * vn;
        ball.velocity.vx = vx - bounce * normal.x;
        ball.velocity.vy = vy - bounce * normal.y;
    }

    return true;
}

export function resolveBallSegmentCollision(
    ball: SteelBall,
    segment: StationarySegment,
): boolean {
    const ballRadius = ball.size.width * 0.5;
    const segmentRadius = segment.thickness * 0.5;
    const maxDistance = ballRadius + segmentRadius;

    const closest = closestPointOnSegment(
        segment.start,
        segment.end,
        ball.position,
    );
    const dx = ball.position.x - closest.x;
    const dy = ball.position.y - closest.y;
    const distanceSq = dx * dx + dy * dy;

    if (distanceSq > maxDistance * maxDistance) {
        return false;
    }

    const distance = Math.sqrt(distanceSq) || 0.0001;
    const normal = { x: dx / distance, y: dy / distance };
    const penetration = maxDistance - distance;

    ball.position.x += normal.x * penetration;
    ball.position.y += normal.y * penetration;

    const { vx, vy } = ball.velocity;
    const vn = vx * normal.x + vy * normal.y;
    if (vn < 0) {
        const restitution = segment.restitution;
        const bounce = (1 + restitution) * vn;
        ball.velocity.vx = vx - bounce * normal.x;
        ball.velocity.vy = vy - bounce * normal.y;
    }

    return true;
}

type CollideableObject = Flipper | Bumper | WallSegment;

export function resolveCollisions(ball: SteelBall, object: CollideableObject) {
    if (object instanceof Flipper) {
        resolveBallFlipperCollision(ball, object);
    } else if (object instanceof Bumper) {
        resolveBallBumperCollision(ball, object);
    } else if (object instanceof WallSegment) {
        resolveBallSegmentCollision(ball, object);
    } else {
        throw new Error('Cannot resolve collisions for unrecognized object');
    }
}
