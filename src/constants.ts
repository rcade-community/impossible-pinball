// Rcade game dimensions
export const SCREEN_WIDTH = 336;
export const SCREEN_HEIGHT = 262;
export const GAME_SCALE = 0.8;
export const DEFAULT_GRAVITY = 3 * SCREEN_HEIGHT;
export const DEFAULT_BALL_SIZE = 15 * GAME_SCALE;
export const DEFAULT_BALL_DRAG = 0.98; // per-second velocity damping
export const DEFAULT_FLIPPER_THICKNESS = 8 * GAME_SCALE;
export const DEFAULT_FLIPPER_LENGTH = 45 * GAME_SCALE;
export const DEFAULT_FLIPPER_RESTITUTION = 0.75;
export const DEFAULT_BUMPER_RADIUS = 14 * GAME_SCALE;
export const DEFAULT_BUMPER_BOUNCINESS = 0.9;
export const DEFAULT_WALL_THICKNESS = 6 * GAME_SCALE;
export const DEFAULT_WALL_RESTITUTION = 0.8;
export const MAX_BALL_SPEED = 900; // clamp after high-energy collisions
export const DEFAULT_DROP_TARGET_WIDTH = 18 * GAME_SCALE;
export const DEFAULT_DROP_TARGET_HEIGHT = 10 * GAME_SCALE;
export const DEFAULT_DROP_TARGET_RESTITUTION = 0.4;
export const DROP_TARGET_SET_BONUS = 500;
export const DROP_TARGET_SET_WINDOW = 5000; // ms window to clear a set
export const DROP_TARGET_HIGHLIGHT_TIME = 800; // ms glow when a set is cleared
export const DEFAULT_LEFT_FLIPPER_ANGLES = {
    restAngle: 0.6,
    flippedAngle: 0.35 * -1,
};
export const DEFAULT_RIGHT_FLIPPER_ANGLES = {
    restAngle: 0.6 * -1,
    flippedAngle: 0.35,
};
