import p5 from 'p5';
import { SYSTEM } from '@rcade/plugin-input-classic';
import { Bumper, Flipper, SteelBall } from './models';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from './constants';
import { draw } from './drawing';
import { ButtonA, ButtonB } from './ui';
import {
    resolveBallFlipperCollision,
    resolveBallBumperCollisions,
} from './physics';

class GameObjects {
    balls: SteelBall[];
    flipperL: Flipper;
    flipperR: Flipper;
    bumpers: Bumper[];

    constructor({
        flipperL,
        flipperR,
        balls,
        bumpers,
    }: {
        balls: SteelBall[];
        flipperL: Flipper;
        flipperR: Flipper;
        bumpers: Bumper[];
    }) {
        this.balls = balls;
        this.flipperL = flipperL;
        this.flipperR = flipperR;
        this.bumpers = bumpers;
    }

    allObjects() {
        return [...this.balls, ...this.bumpers, this.flipperL, this.flipperR];
    }
}

const initializeNewGame = (): GameObjects => {
    return new GameObjects({
        balls: [
            new SteelBall({
                x: SCREEN_WIDTH - 125,
                y: 0,
            }),
        ],
        flipperL: new Flipper({
            handedness: 'left',
            x: 100,
            y: SCREEN_HEIGHT - 50,
        }),
        flipperR: new Flipper({
            handedness: 'right',
            x: SCREEN_WIDTH - 100,
            y: SCREEN_HEIGHT - 50,
        }),
        bumpers: [
            // Keep bumpers higher and off the center line to leave a clear path down
            new Bumper({
                x: SCREEN_WIDTH / 2 - 80,
                y: SCREEN_HEIGHT / 3,
            }),
            new Bumper({
                x: SCREEN_WIDTH / 2 + 80,
                y: SCREEN_HEIGHT / 3,
            }),
            new Bumper({
                x: SCREEN_WIDTH / 2,
                y: SCREEN_HEIGHT / 4,
            }),
        ],
    });
};

const sketch = (p: p5) => {
    let gameStarted = false;
    let gameObjects: GameObjects;

    p.setup = () => {
        p.createCanvas(SCREEN_WIDTH, SCREEN_HEIGHT);
    };

    p.draw = () => {
        p.background(26, 26, 46);

        if (!gameStarted) {
            // Show start screen
            p.fill(255);
            p.textSize(18);
            p.textAlign(p.CENTER, p.CENTER);
            p.text('Press 1P START', SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2);
            p.textSize(12);
            p.text(
                'Use D-PAD to move',
                SCREEN_WIDTH / 2,
                SCREEN_HEIGHT / 2 + 30,
            );

            if (SYSTEM.ONE_PLAYER) {
                // Initialize game
                gameStarted = true;
                gameObjects = initializeNewGame();
            }
            return;
        }

        ButtonA.tick();
        ButtonB.tick();

        const { balls, flipperL, flipperR, bumpers } = gameObjects;

        if (ButtonA.newlyPressed()) flipperL.activate();
        if (ButtonA.newlyUnpressed()) flipperL.deactivate();
        if (ButtonB.newlyPressed()) flipperR.activate();
        if (ButtonB.newlyUnpressed()) flipperR.deactivate();

        // Update flippers first so collision sees their current pose.
        flipperL.updatePosition(p.deltaTime);
        flipperR.updatePosition(p.deltaTime);

        // Update balls, then resolve collisions against flippers.
        for (let i = 0; i < balls.length; i += 1) {
            const ball = balls[i];
            ball.updatePosition(p.deltaTime);
            resolveBallFlipperCollision(ball, flipperL);
            resolveBallFlipperCollision(ball, flipperR);
            for (let j = 0; j < bumpers.length; j += 1) {
                resolveBallBumperCollisions(ball, bumpers[j]);
            }
        }

        gameObjects.allObjects().forEach(draw.bind(null, p));
    };
};

new p5(sketch, document.getElementById('sketch')!);
