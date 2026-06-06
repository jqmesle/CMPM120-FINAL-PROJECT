/**
 * FoodProjectile.js — Player's food projectile
 *
 * Launched upward from the chef at 300 px/s.
 * Differentiated only by the foodType for order matching.
 */
class FoodProjectile extends Phaser.GameObjects.Sprite {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position (above the chef)
     * @param {number} y - Spawn y position
     * @param {string} foodType - "burger", "drink", or "fries"
     */
    constructor(scene, x, y, foodType) {
        super(scene, x, y, foodType);
        scene.add.existing(this);

        this.setScale(1.0);
        this.setDepth(5);

        this.foodType = foodType;
        this.speed = 300;
        this.active = true;
    }

    /**
     * Move upward each frame. Deactivate when off the top edge.
     * @param {number} time - Current time in ms
     * @param {number} delta - Frame delta in ms
     */
    update(time, delta) {
        if (!this.active) return;

        const dt = delta / 1000;
        this.y -= this.speed * dt;

        // Cleanup: off the top of the screen
        if (this.y < -this.displayHeight / 2) {
            this.active = false;
        }
    }

    /**
     * Called when this bullet hits an enemy.
     * Moves it off-screen so it gets reaped next frame.
     */
    onHit() {
        this.y = -100;
        this.active = false;
    }
}
