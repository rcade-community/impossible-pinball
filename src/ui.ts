import { PLAYER_1 } from '@rcade/plugin-input-classic';

class Button {
    isPressed: boolean = false;
    wasPressedOnTick: boolean = false;
    wasUnpressedOnTick: boolean = false;
    buttonName: 'A' | 'B';

    constructor(buttonName: 'A' | 'B') {
        this.buttonName = buttonName;
        this.isPressed = PLAYER_1[buttonName];
    }

    tick() {
        const currentlyPressed = PLAYER_1[this.buttonName];
        if (currentlyPressed) {
            if (this.isPressed) {
                this.wasPressedOnTick = false;
                return;
            }
            if (!this.isPressed) {
                this.isPressed = true;
                this.wasPressedOnTick = true;
                return;
            }
        }
        if (!currentlyPressed) {
            if (this.isPressed) {
                this.isPressed = false;
                this.wasUnpressedOnTick = true;
                return;
            }
            if (!this.isPressed) {
                this.wasUnpressedOnTick = false;
                return;
            }
        }
    }

    newlyPressed() {
        return this.wasPressedOnTick;
    }

    pressed() {
        return this.isPressed;
    }

    newlyUnpressed() {
        return this.wasUnpressedOnTick;
    }
}

class DpadDirection {
    isPressed: boolean = false;
    wasPressedOnTick: boolean = false;
    wasUnpressedOnTick: boolean = false;
    direction: 'up' | 'down' | 'left' | 'right';

    constructor(direction: 'up' | 'down' | 'left' | 'right') {
        this.direction = direction;
        this.isPressed = PLAYER_1.DPAD[direction];
    }

    tick() {
        const currentlyPressed = PLAYER_1.DPAD[this.direction];
        if (currentlyPressed) {
            if (this.isPressed) {
                this.wasPressedOnTick = false;
                return;
            }
            if (!this.isPressed) {
                this.isPressed = true;
                this.wasPressedOnTick = true;
                return;
            }
        }
        if (!currentlyPressed) {
            if (this.isPressed) {
                this.isPressed = false;
                this.wasUnpressedOnTick = true;
                return;
            }
            if (!this.isPressed) {
                this.wasUnpressedOnTick = false;
                return;
            }
        }
    }

    newlyPressed() {
        return this.wasPressedOnTick;
    }

    pressed() {
        return this.isPressed;
    }

    newlyUnpressed() {
        return this.wasUnpressedOnTick;
    }
}

export const ButtonA = new Button('A');
export const ButtonB = new Button('B');
export const DpadDown = new DpadDirection('down');
