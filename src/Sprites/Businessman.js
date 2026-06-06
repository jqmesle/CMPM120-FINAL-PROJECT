/**
 * Businessman.js — Precision/memory enemy
 *
 * Moves straight downward at standard speed with no horizontal movement.
 * Does not fire projectiles.
 * Wrong food: the ENTIRE order resets to the beginning.
 * Punishes careless shooting by forcing the player to re-serve all items.
 */
class Businessman extends BaseEnemy {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {object} config - Enemy configuration
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, {
            ...config,
            spriteKey: "businessman",
            speed: config.speed * 0.5,
            scale: 0.25
        });
    }

    /**
     * Override: on wrong food, reset the entire order instead of a speed penalty.
     * All previously fulfilled items must be re-served.
     * @param {string} _foodType - The wrong food type (unused)
     */
    onWrongFood(_foodType) {
        // Reset order to the original full order
        this.order = [...this.originalOrder];
        // Recreate all order icons to show the reset
        this.createOrderIcons();
    }

    /**
     * Businessman only moves straight down, no special movement logic needed.
     * The base class update() handles this perfectly.
     */
}
