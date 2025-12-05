import p5 from 'p5';
import { SYSTEM } from '@rcade/plugin-input-classic';
import { Flipper, SteelBall } from './models';
import { SCREEN_HEIGHT, SCREEN_WIDTH } from './constants';
import { draw } from './drawing';
import { ButtonA, ButtonB } from './ui';

const sketch = (p: p5) => {
    let gameStarted = false;
    let balls: SteelBall[] = [];
    let flippers: Flipper[] = [];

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
                balls.push(
                    new SteelBall({
                        x: SCREEN_WIDTH / 2,
                        y: 0,
                    }),
                );
                flippers = [
                    new Flipper({
                        handedness: 'left',
                        x: 100,
                        y: SCREEN_HEIGHT - 50,
                    }),
                    new Flipper({
                        handedness: 'right',
                        x: SCREEN_WIDTH - 100,
                        y: SCREEN_HEIGHT - 50,
                    }),
                ];
            }
            return;
        }

        ButtonA.tick();
        ButtonB.tick();
        const [flipperL, flipperR] = flippers;
        if (ButtonA.newlyPressed()) flipperL.activate();
        if (ButtonA.newlyUnpressed()) flipperL.deactivate();
        if (ButtonB.newlyPressed()) flipperR.activate();
        if (ButtonB.newlyUnpressed()) flipperR.deactivate();

        const objects = [...balls, ...flippers];
        for (let i = 0; i < objects.length; i += 1) {
            const object = objects[i];
            object.updatePosition(p.deltaTime);
            draw(p, object);
        }
    };
};

new p5(sketch, document.getElementById('sketch')!);
