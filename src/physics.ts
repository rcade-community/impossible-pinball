import {
    Bumper,
    DropTarget,
    DropTargetSet,
    Flipper,
    StationarySegment,
    SteelBall,
    WallSegment,
} from './models';
import { DEFAULT_FLIPPER_RESTITUTION, MAX_BALL_SPEED } from './constants';

type Point = { x: number; y: number };
type CollisionResult = {
    hit: boolean;
    normal: Point;
    penetration: number;
    contact: Point;
};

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

function collideBallWithSegment(
    ball: SteelBall,
    segment: StationarySegment,
): CollisionResult {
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
        return {
            hit: false,
            normal: { x: 0, y: 0 },
            penetration: 0,
            contact: closest,
        };
    }

    const distance = Math.sqrt(distanceSq) || 0.0001;
    const normal = { x: dx / distance, y: dy / distance };
    const penetration = maxDistance - distance;

    return { hit: true, normal, penetration, contact: closest };
}

function clampVelocity(vx: number, vy: number) {
    const speedSq = vx * vx + vy * vy;
    if (speedSq <= MAX_BALL_SPEED * MAX_BALL_SPEED) {
        return { vx, vy };
    }
    const speed = Math.sqrt(speedSq) || 1;
    const scale = MAX_BALL_SPEED / speed;
    return { vx: vx * scale, vy: vy * scale };
}

export function resolveBallFlipperCollision(
    ball: SteelBall,
    flipper: Flipper,
): boolean {
    const segments: StationarySegment[] = [
        {
            start: flipper.getSegment().a,
            end: flipper.getSegment().b,
            thickness: flipper.thickness,
            restitution: DEFAULT_FLIPPER_RESTITUTION,
        },
        {
            start: flipper.getPreviousSegment().a,
            end: flipper.getPreviousSegment().b,
            thickness: flipper.thickness,
            restitution: DEFAULT_FLIPPER_RESTITUTION,
        },
        {
            start: flipper.getPreviousSegment().b,
            end: flipper.getSegment().b,
            thickness: flipper.thickness,
            restitution: DEFAULT_FLIPPER_RESTITUTION,
        },
    ];

    let best: CollisionResult | null = null;

    for (let i = 0; i < segments.length; i += 1) {
        const hit = collideBallWithSegment(ball, segments[i]);
        if (hit.hit && (!best || hit.penetration > best.penetration)) {
            best = hit;
        }
    }

    if (!best) return false;

    const { normal, penetration, contact } = best;

    // Push the ball out of the flipper capsule along the collision normal.
    ball.position.x += normal.x * penetration;
    ball.position.y += normal.y * penetration;

    // Surface velocity at the contact point due to flipper rotation.
    const r = {
        x: contact.x - flipper.pivot.x,
        y: contact.y - flipper.pivot.y,
    };
    const surfaceVelocity = {
        x: -flipper.angularVelocity * r.y,
        y: flipper.angularVelocity * r.x,
    };

    // Reflect relative velocity across the collision normal with restitution.
    const relVx = ball.velocity.vx - surfaceVelocity.x;
    const relVy = ball.velocity.vy - surfaceVelocity.y;
    const vn = relVx * normal.x + relVy * normal.y;
    if (vn < 0) {
        const bounce = (1 + DEFAULT_FLIPPER_RESTITUTION) * vn;
        const newRelVx = relVx - bounce * normal.x;
        const newRelVy = relVy - bounce * normal.y;
        const nextVx = newRelVx + surfaceVelocity.x;
        const nextVy = newRelVy + surfaceVelocity.y;
        const clamped = clampVelocity(nextVx, nextVy);
        ball.velocity.vx = clamped.vx;
        ball.velocity.vy = clamped.vy;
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

    bumper.activate();
    bumper.scoringCounter.registerPoints(Bumper.POINTS_ON_COLLISION);

    return true;
}

export function resolveBallSegmentCollision(
    ball: SteelBall,
    segment: StationarySegment,
): boolean {
    const result = collideBallWithSegment(ball, segment);
    if (!result.hit) return false;

    ball.position.x += result.normal.x * result.penetration;
    ball.position.y += result.normal.y * result.penetration;

    const { vx, vy } = ball.velocity;
    const vn = vx * result.normal.x + vy * result.normal.y;
    if (vn < 0) {
        const bounce = (1 + segment.restitution) * vn;
        ball.velocity.vx = vx - bounce * result.normal.x;
        ball.velocity.vy = vy - bounce * result.normal.y;
    }

    return true;
}

export function resolveBallDropTargetCollision(
    ball: SteelBall,
    target: DropTarget,
): boolean {
    if (target.isDown) return false;
    // Treat the target as a vertical segment for collision; height handled via center position.
    const halfHeight = target.height * 0.5;
    const segment: StationarySegment = {
        start: { x: target.position.x, y: target.position.y - halfHeight },
        end: { x: target.position.x, y: target.position.y + halfHeight },
        thickness: target.width,
        restitution: target.restitution,
    };
    const hit = resolveBallSegmentCollision(ball, segment);
    if (hit) {
        const owningSet = target.set;
        owningSet.hit(target);
        target.scoringCounter.registerPoints(DropTarget.POINTS_ON_HIT);
        if (target.set.isCleared())
            target.set.scoringCounter.registerPoints(
                DropTargetSet.POINTS_ON_COMPLETION,
            );
    }
    return hit;
}

type CollideableObject =
    | Flipper
    | Bumper
    | WallSegment
    | DropTarget
    | DropTargetSet;

export function resolveCollisions(ball: SteelBall, object: CollideableObject) {
    if (object instanceof Flipper) {
        resolveBallFlipperCollision(ball, object);
    } else if (object instanceof Bumper) {
        resolveBallBumperCollision(ball, object);
    } else if (object instanceof WallSegment) {
        resolveBallSegmentCollision(ball, object);
    } else if (object instanceof DropTarget) {
        resolveBallDropTargetCollision(ball, object);
    } else if (object instanceof DropTargetSet) {
        // Sets themselves are not directly collideable; ignore.
    } else {
        throw new Error('Cannot resolve collisions for unrecognized object');
    }
}
