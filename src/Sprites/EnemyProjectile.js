/**
 * EnemyProjectile.js — Enemy's projectile (notepad or reflected food)
 *
 * Travels downward toward the chef. If it hits the chef, the player
 * loses one life. Reflected food from Gordon Ramsay is tinted green.
 */
class EnemyProjectile extends Phaser.GameObjects.Sprite {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {string} assetKey - Texture key ("notepad" or a food key for reflected food)
     * @param {number} speed - Downward speed in px/s
     * @param {boolean} isReflected - If true, tint green (Ramsay's reflected food)
     */
    constructor(scene, x, y, assetKey, speed, isReflected = false) {
        super(scene, x, y, assetKey);
        scene.add.existing(this);

        this.setScale(0.05);
        this.setDepth(5);

        this.speed = speed;
        this.active = true;

        // Green tint for reflected food so player can distinguish it
        if (isReflected) {
            this.setScale(1);
            this.setTint(0x00ff00);
        }
    }

    /**
     * Move downward each frame. Deactivate when off the bottom edge.
     * @param {number} time - Current time in ms
     * @param {number} delta - Frame delta in ms
     */
    update(time, delta) {
        if (!this.active) return;

        const dt = delta / 1000;
        this.y += this.speed * dt;

        // Cleanup: off the bottom of the screen
        if (this.y > 600 + this.displayHeight / 2) {
            this.active = false;
        }
    }
}
