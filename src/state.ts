import {
    DEFAULT_DROP_TARGET_HEIGHT,
    DEFAULT_DROP_TARGET_WIDTH,
    GAME_SCALE,
    SCREEN_HEIGHT,
    SCREEN_WIDTH,
} from './constants';
import {
    AnimatedObject,
    Bumper,
    DropTarget,
    DropTargetSet,
    Flipper,
    ScoringObject,
    SteelBall,
    WallSegment,
} from './models';

export class GameObjects {
    balls: SteelBall[];
    flipperL: Flipper;
    flipperR: Flipper;
    bumpers: Bumper[];
    walls: WallSegment[];
    dropTargets: DropTarget[];
    dropTargetSets: DropTargetSet[];

    constructor({
        flipperL,
        flipperR,
        balls,
        bumpers,
        walls,
        dropTargets,
        dropTargetSets,
    }: {
        balls: SteelBall[];
        flipperL: Flipper;
        flipperR: Flipper;
        bumpers: Bumper[];
        walls: WallSegment[];
        dropTargets: DropTarget[];
        dropTargetSets: DropTargetSet[];
    }) {
        this.balls = balls;
        this.flipperL = flipperL;
        this.flipperR = flipperR;
        this.bumpers = bumpers;
        this.walls = walls;
        this.dropTargets = dropTargets;
        this.dropTargetSets = dropTargetSets;
    }

    allObjects() {
        return [
            ...this.balls,
            ...this.bumpers,
            ...this.dropTargets,
            ...this.walls,
            this.flipperL,
            this.flipperR,
        ];
    }

    allCollideableObjects() {
        return [
            ...this.bumpers,
            ...this.dropTargets,
            ...this.walls,
            this.flipperL,
            this.flipperR,
        ];
    }

    allAnimatedObjects(): AnimatedObject[] {
        return [...this.bumpers, ...this.dropTargetSets];
    }

    allScoringObjects(): ScoringObject[] {
        return [...this.bumpers, ...this.dropTargets, ...this.dropTargetSets];
    }
}

class ScoringEvents {
    a: number[];
    maxSize: number;

    constructor(maxSize: number = 50) {
        this.maxSize = maxSize;
        this.a = [];
    }

    push(n: number) {
        this.a.push(n);
        if (this.a.length > this.maxSize) {
            this.a = this.a.slice(this.a.length - this.maxSize);
        }
    }

    getEvents() {
        return this.a;
    }
}

export type ScoringState = {
    score: number;
    scoringEvents: ScoringEvents;
};

export class GameState {
    objects: GameObjects;
    scoring: ScoringState = { score: 0, scoringEvents: new ScoringEvents() };

    constructor(objects: GameObjects) {
        this.objects = objects;
    }

    incrementScore(n: number) {
        this.scoring.scoringEvents.push(n);
        this.scoring.score += n;
    }
}

export const spawnBall = () => {
    // Get a number between 25 and 45
    const randomOffset = Math.floor(Math.random() * 20) + 35;
    return new SteelBall({
        x: SCREEN_WIDTH / 2 + randomOffset * GAME_SCALE,
        y: 0,
    });
};

type ScaleFunction = (v: number) => number;

const initializeDropTargets = (s: ScaleFunction) => {
    const width = DEFAULT_DROP_TARGET_WIDTH;
    const height = DEFAULT_DROP_TARGET_HEIGHT;
    const leftCenterX = SCREEN_WIDTH * 0.2;
    const rightCenterX = SCREEN_WIDTH * 0.8;

    const partialDropTargetOptions = {
        y: SCREEN_HEIGHT * 0.1,
        width,
        height,
    };

    const marginSize = s(5);

    const dropTargetSets = [
        DropTargetSet.create([
            {
                ...partialDropTargetOptions,
                x: leftCenterX - width - marginSize,
            },
            {
                ...partialDropTargetOptions,
                x: leftCenterX,
            },
            {
                ...partialDropTargetOptions,
                x: leftCenterX + width + marginSize,
            },
        ]),
        DropTargetSet.create([
            {
                ...partialDropTargetOptions,
                x: rightCenterX + width + marginSize,
            },
            {
                ...partialDropTargetOptions,
                x: rightCenterX,
            },
            {
                ...partialDropTargetOptions,
                x: rightCenterX - width - marginSize,
            },
        ]),
    ];
    return dropTargetSets;
};

export const initializeNewGame = (): GameState => {
    const s = (v: number) => v * GAME_SCALE;

    const dropTargetSets = initializeDropTargets(s);

    const gameObjects = new GameObjects({
        balls: [spawnBall()],
        flipperL: new Flipper({
            handedness: 'left',
            x: s(155),
            y: SCREEN_HEIGHT - s(50),
        }),
        flipperR: new Flipper({
            handedness: 'right',
            x: SCREEN_WIDTH - s(155),
            y: SCREEN_HEIGHT - s(50),
        }),
        bumpers: [
            // Keep bumpers higher and off the center line to leave a clear path down
            new Bumper({
                x: SCREEN_WIDTH / 2 - s(80),
                y: SCREEN_HEIGHT / 3,
            }),
            new Bumper({
                x: SCREEN_WIDTH / 2 + s(80),
                y: SCREEN_HEIGHT / 3,
            }),
            new Bumper({
                x: SCREEN_WIDTH / 2,
                y: SCREEN_HEIGHT / 4,
            }),
        ],
        walls: [
            // Vertical side walls
            new WallSegment({
                start: { x: s(18), y: 0 },
                end: { x: s(18), y: SCREEN_HEIGHT - s(90) },
            }),
            new WallSegment({
                start: { x: SCREEN_WIDTH - s(18), y: 0 },
                end: { x: SCREEN_WIDTH - s(18), y: SCREEN_HEIGHT - s(90) },
            }),
            // Sloped guides to feed balls back to flippers
            new WallSegment({
                start: { x: s(18), y: SCREEN_HEIGHT - s(90) },
                end: { x: s(150), y: SCREEN_HEIGHT - s(55) },
            }),
            new WallSegment({
                start: {
                    x: SCREEN_WIDTH - s(18),
                    y: SCREEN_HEIGHT - s(90),
                },
                end: { x: SCREEN_WIDTH - s(150), y: SCREEN_HEIGHT - s(55) },
            }),
        ],
        dropTargets: dropTargetSets.flatMap((dts) => dts.getTargets()),
        dropTargetSets,
    });

    const gameState = new GameState(gameObjects);

    return gameState;
};
