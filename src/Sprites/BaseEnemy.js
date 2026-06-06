/**
 * BaseEnemy.js — Base class for all regular enemies
 *
 * Handles the core food-order matching system: generating orders,
 * displaying order icons, processing correct/wrong food hits,
 * escape detection, and the puff animation on defeat/escape.
 *
 * Subclasses (Karen, Businessman, Kid) override movement patterns
 * and wrong-food penalty behavior.
 */
class BaseEnemy extends Phaser.GameObjects.Sprite {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position (typically 80)
     * @param {object} config - Enemy configuration
     * @param {string[]} config.order - Array of food type strings
     * @param {number} config.speed - Base downward speed in px/s
     * @param {number} config.scale - Sprite scale (default 0.25)
     * @param {number} config.tint - Tint color for visual distinction
     * @param {function} config.onDefeat - Callback when order is completed
     * @param {function} config.onEscape - Callback when enemy escapes
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, config.spriteKey || "fatguypixel");
        scene.add.existing(this);

        this.setScale(config.scale || 0.25);
        if (config.spriteKey) {
            this.setDepth(3);
        } else {
            this.setTint(config.tint || 0xffffff);
            this.setDepth(3);
        }

        // Order system
        this.order = [...config.order];
        this.originalOrder = [...config.order];
        this.orderIcons = [];
        this.createOrderIcons();

        // In-order scoring tracker
        this.servedInOrder = true; // stays true if every correct hit matches order[0]
        this.pointsEarned = 0;

        // Movement
        this.baseSpeed = config.speed;
        this.speed = config.speed;
        this.wrongFoodPenalty = 0;

        // Callbacks
        this.onDefeat = config.onDefeat || (() => {});
        this.onEscape = config.onEscape || (() => {});

        // State
        this.isDefeated = false;
        this.isEscaping = false;
        this.isAlive = true;
    }

    /**
     * Generate a random order of given length from the three food types.
     * @param {number} length - Number of items in the order
     * @returns {string[]} Array of food type strings
     */
    static generateOrder(length) {
        const foodTypes = ["burger", "drink", "fries"];
        const order = [];
        for (let i = 0; i < length; i++) {
            order.push(foodTypes[Math.floor(Math.random() * foodTypes.length)]);
        }
        return order;
    }

    /**
     * Create small food sprites above the enemy representing the order.
     * Icons are at 0.4 scale, offset -60px vertically, 35px apart horizontally.
     */
    createOrderIcons() {
        this.destroyOrderIcons();
        const totalWidth = (this.order.length - 1) * 35;
        const startX = this.x - totalWidth / 2;
        for (let i = 0; i < this.order.length; i++) {
            const icon = this.scene.add.image(startX + i * 35, this.y - 60, this.order[i]);
            icon.setScale(0.4);
            icon.setDepth(8);
            this.orderIcons.push(icon);
        }
    }

    /**
     * Update order icon positions each frame to track the enemy.
     */
    updateOrderIcons() {
        const totalWidth = (this.orderIcons.length - 1) * 35;
        const startX = this.x - totalWidth / 2;
        for (let i = 0; i < this.orderIcons.length; i++) {
            this.orderIcons[i].setPosition(startX + i * 35, this.y - 60);
        }
    }

    /**
     * Remove and destroy all order icons.
     */
    destroyOrderIcons() {
        for (const icon of this.orderIcons) {
            icon.destroy();
        }
        this.orderIcons = [];
    }

    /**
     * Called when a food projectile hits this enemy.
     * @param {string} foodType - The food type of the projectile
     * @returns {string} "correct" if the food matched, "wrong" if it didn't, "none" if already defeated
     */
    hitByFood(foodType) {
        if (!this.isAlive) return "none";

        const matchIndex = this.order.indexOf(foodType);
        if (matchIndex !== -1) {
            // Check if this was an in-order hit (matches the next expected item)
            if (matchIndex !== 0) {
                this.servedInOrder = false;
            }

            // Correct food: remove the first matching item from the order
            this.order.splice(matchIndex, 1);

            // Destroy the corresponding icon (first icon matching this food type)
            if (this.orderIcons.length > 0) {
                const iconIndex = this.orderIcons.findIndex(
                    (icon) => icon.texture.key === foodType
                );
                if (iconIndex !== -1) {
                    this.orderIcons[iconIndex].destroy();
                    this.orderIcons.splice(iconIndex, 1);
                }
            }

            this.scene.sound.play("bite", { volume: 0.25 });
            this.pointsEarned += 25;

            // Check if order is fully completed
            if (this.order.length === 0) {
                this.completeOrder();
            }
            return "correct";
        } else {
            // Wrong food: apply enemy-specific penalty
            this.onWrongFood(foodType);
            return "wrong";
        }
    }

    /**
     * Default wrong food behavior: increase speed by 50 px/s.
     * Subclasses override this for special behavior (e.g., Businessman resets order).
     * @param {string} _foodType - The wrong food type (unused in default)
     */
    onWrongFood(_foodType) {
        this.wrongFoodPenalty += 50;
        this.speed = this.baseSpeed + this.wrongFoodPenalty;
    }

    /**
     * Handle order completion: play puff, call onDefeat callback.
     */
    completeOrder() {
        this.isAlive = false;
        this.isDefeated = true;
        this.setVisible(false);
        this.destroyOrderIcons();

        // Apply 2x multiplier bonus if the entire order was served in sequence
        if (this.servedInOrder && this.originalOrder.length > 1) {
            this.scene.hud.addScore(this.pointsEarned);
        }

        this.scene.sound.play("bell", { volume: 0.25 });
        this.scene.playPuffAnimation(this.x, this.y, () => {
            this.onDefeat();
            this.destroy();
        });
    }

    /**
     * Handle enemy escaping off the bottom of the screen.
     */
    escape() {
        this.isAlive = false;
        this.isEscaping = true;
        this.setVisible(false);
        this.destroyOrderIcons();
        this.scene.playPuffAnimation(this.x, this.y, () => {
            this.onEscape();
            this.destroy();
        });
    }

    /**
     * Base update: move downward and check for escape.
     * @param {number} _time - Current time in ms
     * @param {number} delta - Frame delta in ms
     */
    update(_time, delta) {
        if (!this.isAlive) return;

        const dt = delta / 1000;
        this.y += this.speed * dt;

        // Update order icons to track position
        this.updateOrderIcons();

        // Check if enemy has escaped past the bottom
        if (this.y > 600) {
            this.escape();
        }
    }
}
