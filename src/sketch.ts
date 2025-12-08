import p5 from 'p5';
import { SYSTEM } from '@rcade/plugin-input-classic';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from './constants';
import { draw, drawScore, drawDropTargetSetGlow } from './drawing';
import { ButtonA, ButtonB, DpadDown } from './ui';
import { resolveCollisions } from './physics';
import { GameState, initializeNewGame, spawnBall } from './state';

const sketch = (p: p5) => {
    let gameStarted = false;
    let gameState: GameState;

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
                'A for left flipper; B for right flipper',
                SCREEN_WIDTH / 2,
                SCREEN_HEIGHT / 2 + 30,
            );
            p.text(
                'Down on joystick for more balls',
                SCREEN_WIDTH / 2,
                SCREEN_HEIGHT / 2 + 60,
            );

            if (SYSTEM.ONE_PLAYER) {
                // Initialize game
                gameStarted = true;
                gameState = initializeNewGame();
            }
            return;
        }

        ButtonA.tick();
        ButtonB.tick();
        DpadDown.tick();

        const gameObjects = gameState.objects;
        const { balls, flipperL, flipperR } = gameObjects;

        if (ButtonA.newlyPressed()) flipperL.activate();
        if (ButtonA.newlyUnpressed()) flipperL.deactivate();
        if (ButtonB.newlyPressed()) flipperR.activate();
        if (ButtonB.newlyUnpressed()) flipperR.deactivate();

        // Update flippers first so collision sees their current pose.
        flipperL.updatePosition(p.deltaTime);
        flipperR.updatePosition(p.deltaTime);

        // Advance animations (bumpers)
        gameObjects
            .allAnimatedObjects()
            .forEach((obj) => obj.updateAnimation(p.deltaTime));

        // Update balls with substeps to reduce tunneling, then resolve collisions.
        const substeps = Math.max(1, Math.ceil(p.deltaTime / 8));
        const stepDt = p.deltaTime / substeps;
        for (let i = 0; i < balls.length; i += 1) {
            const ball = balls[i];
            for (let s = 0; s < substeps; s += 1) {
                ball.updatePosition(stepDt);
                gameObjects
                    .allCollideableObjects()
                    .forEach(resolveCollisions.bind(null, ball));
            }
        }

        // Drop a new ball on DPAD down
        if (DpadDown.newlyPressed()) {
            gameObjects.balls.push(spawnBall());
        }

        // Remove balls that have fallen below the screen
        gameObjects.balls = gameObjects.balls.filter(
            (ball) => ball.position.y - ball.size.height * 0.5 <= SCREEN_HEIGHT,
        );

        gameObjects.allScoringObjects().forEach((object) => {
            const points = object.scoringCounter.releasePoints();
            if (points) gameState.incrementScore(points);
        });
        drawScore(p, gameState.scoring);

        // Draw drop-target set glow first so targets render on top.
        gameObjects.dropTargetSets.forEach((set) =>
            drawDropTargetSetGlow(p, set),
        );

        gameObjects.allObjects().forEach(draw.bind(null, p));
    };
};

new p5(sketch, document.getElementById('sketch')!);
