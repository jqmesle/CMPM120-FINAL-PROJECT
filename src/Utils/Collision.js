/**
 * Collision.js — Center-based AABB overlap detection
 *
 * Uses scaled display dimensions for collision checks,
 * as specified in the game design document.
 */
class Collision {
    /**
     * Check if two sprites overlap using center-based AABB.
     * @param {Phaser.GameObjects.Sprite} a - First sprite
     * @param {Phaser.GameObjects.Sprite} b - Second sprite
     * @returns {boolean} True if the sprites overlap
     */
    static checkOverlap(a, b) {
        const dx = Math.abs(a.x - b.x);
        const dy = Math.abs(a.y - b.y);
        const overlapX = a.displayWidth / 2 + b.displayWidth / 2;
        const overlapY = a.displayHeight / 2 + b.displayHeight / 2;
        return dx <= overlapX && dy <= overlapY;
    }
}
