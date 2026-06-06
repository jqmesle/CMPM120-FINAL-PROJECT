/**
 * Kid.js — Fast evasive enemy
 *
 * Moves very quickly left and right (500 px/s) while advancing downward.
 * Always has exactly 1 order item regardless of level.
 * Tests aim and timing — the player must predict where the Kid will be.
 */
class Kid extends BaseEnemy {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {object} config - Enemy configuration
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, {
            ...config,
            spriteKey: "kid",
            scale: 0.07
        });

        // Horizontal zig-zag movement
        this.horizontalSpeed = 500; // px/s
        this.horizontalDirection = Math.random() < 0.5 ? 1 : -1; // Start left or right randomly

        // Kid moves down slower than other enemies to give the player time to aim
        this.speed *= 0.4;
    }

    /**
     * Update: zig-zag horizontally while advancing downward.
     * Bounces off the screen edges.
     * @param {number} time - Current time in ms
     * @param {number} delta - Frame delta in ms
     */
    update(time, delta) {
        if (!this.isAlive) return;

        const dt = delta / 1000;

        // Fast horizontal movement with edge bouncing
        this.x += this.horizontalDirection * this.horizontalSpeed * dt;

        // Bounce off screen edges
        const halfW = this.displayWidth / 2;
        if (this.x < halfW) {
            this.x = halfW;
            this.horizontalDirection = 1;
        } else if (this.x > 800 - halfW) {
            this.x = 800 - halfW;
            this.horizontalDirection = -1;
        }

        // Advance downward
        this.y += this.speed * dt;

        // Update order icons to track position
        this.updateOrderIcons();

        // Check escape
        if (this.y > 600) {
            this.escape();
        }
    }
}
