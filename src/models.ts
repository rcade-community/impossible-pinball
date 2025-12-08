import {
    DEFAULT_BALL_SIZE,
    DEFAULT_BALL_DRAG,
    DEFAULT_BUMPER_BOUNCINESS,
    DEFAULT_BUMPER_RADIUS,
    DEFAULT_DROP_TARGET_HEIGHT,
    DEFAULT_DROP_TARGET_RESTITUTION,
    DEFAULT_DROP_TARGET_WIDTH,
    DEFAULT_FLIPPER_LENGTH,
    DEFAULT_FLIPPER_THICKNESS,
    DEFAULT_GRAVITY,
    DEFAULT_LEFT_FLIPPER_ANGLES,
    DEFAULT_RIGHT_FLIPPER_ANGLES,
    DROP_TARGET_HIGHLIGHT_TIME,
    DEFAULT_WALL_RESTITUTION,
    DEFAULT_WALL_THICKNESS,
} from './constants';

type Pixels = number;
type Radians = number;
type RadiansPerSecond = number;
type Milliseconds = number;

type Size = {
    width: Pixels;
    height: Pixels;
};

type Position = {
    x: Pixels;
    y: Pixels;
};

type Velocity = {
    vx: Pixels;
    vy: Pixels;
};

type Acceleration = {
    ax: Pixels;
    ay: Pixels;
};

export interface AnimatedObject {
    updateAnimation(deltaTimeMs: Milliseconds): void;
}

export interface ScoringObject {
    scoringCounter: ScoringCounter;
}

export interface StationarySegment {
    start: Position;
    end: Position;
    thickness: Pixels;
    restitution: number;
}

interface MovableObject {
    updatePosition(deltaTimeMs: Milliseconds): void;
}

export class SteelBall implements MovableObject {
    size: Size;
    position: Position;
    velocity: Velocity;
    acceleration: Acceleration;

    constructor({
        height = DEFAULT_BALL_SIZE,
        width = DEFAULT_BALL_SIZE,
        x,
        y,
        vx = 0,
        vy = 0,
        ax = 0,
        ay = DEFAULT_GRAVITY,
    }: {
        height?: Pixels;
        width?: Pixels;
        x: Pixels;
        y: Pixels;
        vx?: Pixels;
        vy?: Pixels;
        ax?: Pixels;
        ay?: Pixels;
    }) {
        this.size = { height, width };
        this.position = { x, y };
        this.velocity = { vx, vy };
        this.acceleration = { ax, ay };
    }

    updatePosition(deltaTimeMs: Milliseconds) {
        const deltaTimeSec = deltaTimeMs / 1000;
        const { acceleration, position, velocity } = this;
        const { x, y } = position;
        const { ax, ay } = acceleration;
        const { vx, vy } = velocity;
        this.position = {
            x: x + vx * deltaTimeSec,
            y: y + vy * deltaTimeSec,
        };
        const newVx = vx + ax * deltaTimeSec;
        const newVy = vy + ay * deltaTimeSec;
        const damping = Math.pow(DEFAULT_BALL_DRAG, deltaTimeSec);
        this.velocity = {
            vx: newVx * damping,
            vy: newVy * damping,
        };
    }
}

type ActivationState = {
    animationInterval: Milliseconds | false;
};

class ScoringCounter {
    points: number = 0;

    registerPoints(points: number): void {
        this.points += points;
    }

    releasePoints(): number {
        const points = this.getPoints();
        this.clear();
        return points;
    }

    private getPoints() {
        return this.points;
    }

    private clear(): void {
        this.points = 0;
    }
}

export class Bumper implements AnimatedObject, ScoringObject {
    position: Position;
    radius: Pixels;
    restRadius: Pixels;
    bounciness: number;

    static ANIMATION_DURATION: Milliseconds = 500;

    activationState: ActivationState = { animationInterval: false };

    static POINTS_ON_COLLISION = 50;
    scoringCounter = new ScoringCounter();

    constructor({
        x,
        y,
        radius = DEFAULT_BUMPER_RADIUS,
        bounciness = DEFAULT_BUMPER_BOUNCINESS,
    }: {
        x: Pixels;
        y: Pixels;
        radius?: Pixels;
        bounciness?: number;
    }) {
        this.position = { x, y };
        this.radius = radius;
        this.restRadius = radius;
        this.bounciness = bounciness;
    }

    activate() {
        this.activationState = { animationInterval: Bumper.ANIMATION_DURATION };
    }

    updateAnimation(deltaTimeMs: Milliseconds) {
        const { animationInterval } = this.activationState;
        if (animationInterval === false) return;

        const remaining = animationInterval - deltaTimeMs;
        const clampedRemaining =
            remaining > 0
                ? remaining
                : (this.activationState.animationInterval = false);

        // Normalized progress 0..1
        const t = remaining > 0 ? 1 - remaining / Bumper.ANIMATION_DURATION : 1;

        let scale: number;
        if (t < 0.4) {
            // Contract
            scale = 1 + (0.85 - 1) * (t / 0.4);
        } else if (t < 0.8) {
            // Expand past 1
            scale = 0.85 + (1.08 - 0.85) * ((t - 0.4) / 0.4);
        } else {
            // Settle back to rest
            scale = 1.08 + (1 - 1.08) * ((t - 0.8) / 0.2);
        }

        this.radius = this.restRadius * scale;

        // End of animation, reset radius and timer.
        if (remaining <= 0) {
            this.radius = this.restRadius;
            this.activationState = { animationInterval: false };
        } else {
            this.activationState = { animationInterval: clampedRemaining };
        }
    }
}

type DropTargetOptions = {
    x: Pixels;
    y: Pixels;
    width?: Pixels;
    height?: Pixels;
    restitution?: number;
    set: DropTargetSet;
};

export class DropTarget implements ScoringObject {
    position: Position;
    width: Pixels;
    height: Pixels;
    restitution: number;
    isDown: boolean = false;
    set: DropTargetSet;
    static POINTS_ON_HIT = 100;
    scoringCounter = new ScoringCounter();

    static DROP_TARGET_RESET_TIME: Milliseconds = 3000;

    constructor({
        x,
        y,
        set,
        width = DEFAULT_DROP_TARGET_WIDTH,
        height = DEFAULT_DROP_TARGET_HEIGHT,
        restitution = DEFAULT_DROP_TARGET_RESTITUTION,
    }: DropTargetOptions) {
        this.position = { x, y };
        this.width = width;
        this.height = height;
        this.restitution = restitution;
        this.set = set;
    }

    activate() {
        this.isDown = true;
    }

    reset() {
        this.isDown = false;
    }
}

export class DropTargetSet implements AnimatedObject, ScoringObject {
    targets: DropTarget[] = [];
    windowTimer: Milliseconds = 0;
    scoringCounter = new ScoringCounter();
    highlightTimer: Milliseconds = 0;

    static POINTS_ON_COMPLETION = 1500;
    static DROP_TARGET_SET_WINDOW_MS = 8000;

    static create(
        dropTargetOptions: Omit<DropTargetOptions, 'set'>[],
    ): DropTargetSet {
        const s = new DropTargetSet();
        s.targets = dropTargetOptions.map(
            (options) =>
                new DropTarget({
                    ...options,
                    set: s,
                }),
        );
        return s;
    }

    hit(target: DropTarget) {
        target.activate();
        this.windowTimer = DropTargetSet.DROP_TARGET_SET_WINDOW_MS;
        if (this.isCleared()) {
            this.highlightTimer = DROP_TARGET_HIGHLIGHT_TIME;
        }
    }

    updateAnimation(deltaTimeMs: Milliseconds) {
        if (this.windowTimer > 0) {
            this.windowTimer -= deltaTimeMs;
            if (this.windowTimer <= 0) {
                // Window expired; reset all targets
                this.targets.forEach((t) => t.reset());
            }
        }
        if (this.highlightTimer > 0) {
            this.highlightTimer = Math.max(
                0,
                this.highlightTimer - deltaTimeMs,
            );
        }
    }

    getTargets(): DropTarget[] {
        return this.targets;
    }

    isCleared(): boolean {
        return this.getTargets().every((target) => target.isDown);
    }
}

export class WallSegment implements StationarySegment {
    start: Position;
    end: Position;
    thickness: Pixels;
    restitution: number;

    constructor({
        start,
        end,
        thickness = DEFAULT_WALL_THICKNESS,
        restitution = DEFAULT_WALL_RESTITUTION,
    }: {
        start: Position;
        end: Position;
        thickness?: Pixels;
        restitution?: number;
    }) {
        this.start = start;
        this.end = end;
        this.thickness = thickness;
        this.restitution = restitution;
    }
}

export class Flipper implements MovableObject {
    // Fixed pivot point in world space
    pivot: Position;

    // Shape
    length: Pixels;
    thickness: Pixels;

    // Rotation state
    angle: Radians;
    previousAngle: Radians;
    angularVelocity: RadiansPerSecond = 0;

    // Controls / limits
    restAngle: Radians;
    flippedAngle: Radians;
    flipSpeed: RadiansPerSecond; // how fast it moves when pressed
    returnSpeed: RadiansPerSecond; // how fast it returns when released

    // Whether the flipper extends to the right (left flipper) or to the left (right flipper)
    handedness: 'left' | 'right';

    isActivated: boolean = false;

    constructor({
        x,
        y,
        thickness = DEFAULT_FLIPPER_THICKNESS,
        length = DEFAULT_FLIPPER_LENGTH,
        handedness,
        restAngle = handedness === 'right'
            ? DEFAULT_RIGHT_FLIPPER_ANGLES.restAngle
            : DEFAULT_LEFT_FLIPPER_ANGLES.restAngle,
        flippedAngle = handedness === 'left'
            ? DEFAULT_LEFT_FLIPPER_ANGLES.flippedAngle
            : DEFAULT_RIGHT_FLIPPER_ANGLES.flippedAngle,
        flipSpeed = 14,
        returnSpeed = 10,
    }: {
        x: Pixels;
        y: Pixels;
        length?: Pixels;
        handedness: 'left' | 'right';
        restAngle?: Radians;
        flippedAngle?: Radians;
        flipSpeed?: RadiansPerSecond;
        returnSpeed?: RadiansPerSecond;
        thickness?: Pixels;
    }) {
        this.pivot = { x, y };
        this.length = length;
        this.thickness = thickness;
        this.handedness = handedness;

        this.restAngle = restAngle;
        this.flippedAngle = flippedAngle;
        this.flipSpeed = flipSpeed;
        this.returnSpeed = returnSpeed;

        this.angle = restAngle;
        this.previousAngle = restAngle;
    }

    getTipPosition(angle: Radians = this.angle): Position {
        const dir = this.handedness === 'left' ? 1 : -1;
        return {
            x: this.pivot.x + Math.cos(angle) * this.length * dir,
            y: this.pivot.y + Math.sin(angle) * this.length * dir,
        };
    }

    getSegment(angle: Radians = this.angle): { a: Position; b: Position } {
        return { a: { ...this.pivot }, b: this.getTipPosition(angle) };
    }

    getPreviousSegment(): { a: Position; b: Position } {
        return this.getSegment(this.previousAngle);
    }

    activate() {
        this.isActivated = true;
    }

    deactivate() {
        this.isActivated = false;
    }

    updatePosition(deltaTimeMs: Milliseconds) {
        const deltaTimeSec = deltaTimeMs / 1000;
        this.previousAngle = this.angle;
        const targetAngle = this.isActivated
            ? this.flippedAngle
            : this.restAngle;
        const speed = this.isActivated ? this.flipSpeed : this.returnSpeed;
        const maxDelta = speed * deltaTimeSec;
        const delta = targetAngle - this.angle;

        if (Math.abs(delta) <= maxDelta) {
            this.angle = targetAngle;
            this.angularVelocity = 0;
            return;
        }

        this.angle += Math.sign(delta) * maxDelta;
        this.angularVelocity = (this.angle - this.previousAngle) / deltaTimeSec;
    }
}
