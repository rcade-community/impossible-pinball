import { GAME_SCALE, SCREEN_HEIGHT, SCREEN_WIDTH } from './constants';
import { Bumper, Flipper, SteelBall, WallSegment } from './models';

export class GameObjects {
    balls: SteelBall[];
    flipperL: Flipper;
    flipperR: Flipper;
    bumpers: Bumper[];
    walls: WallSegment[];

    constructor({
        flipperL,
        flipperR,
        balls,
        bumpers,
        walls,
    }: {
        balls: SteelBall[];
        flipperL: Flipper;
        flipperR: Flipper;
        bumpers: Bumper[];
        walls: WallSegment[];
    }) {
        this.balls = balls;
        this.flipperL = flipperL;
        this.flipperR = flipperR;
        this.bumpers = bumpers;
        this.walls = walls;
    }

    allObjects() {
        return [
            ...this.balls,
            ...this.bumpers,
            ...this.walls,
            this.flipperL,
            this.flipperR,
        ];
    }

    allCollideableObjects() {
        return [...this.bumpers, ...this.walls, this.flipperL, this.flipperR];
    }

    allAnimatedObjects() {
        return [...this.bumpers];
    }

    allScoringObjects() {
        return [...this.bumpers];
    }
}

export class GameState {
    objects: GameObjects;
    score: number = 0;

    constructor(objects: GameObjects) {
        this.objects = objects;
    }

    incrementScore(n: number) {
        this.score += n;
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

export const initializeNewGame = (): GameState => {
    const s = (v: number) => v * GAME_SCALE;

    return new GameState(
        new GameObjects({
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
        }),
    );
};
