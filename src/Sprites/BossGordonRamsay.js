/**
 * BossGordonRamsay.js — Level 3 Boss (Final Boss)
 *
 * Theme: Final kitchen nightmare.
 * Has a large food order that must be served like a normal enemy.
 * Correct food: order progresses normally.
 * Wrong food: Ramsay throws that food back as a green-tinted
 *   enemy projectile toward the chef.
 *
 * Three phases:
 *   Phase 1 (start): Only reflects wrong food. No customer waves.
 *   Phase 2 (~60% order completed): Begins summoning waves of customers.
 *   Phase 3 (final portion): Reflects wrong food faster, larger waves.
 *
 * Gameplay purpose: Final exam — serve accurately, dodge reflected
 * food, and manage customer waves simultaneously.
 */
class BossGordonRamsay extends BaseEnemy {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {object} config - Boss configuration
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, {
            ...config,
            spriteKey: "gordan",
            scale: 0.25
        });

        // Boss movement
        this.bossSpeed = 180; // Horizontal speed
        this.horizontalDirection = 1;

        // Always vulnerable
        this.isVulnerable = true;

        // Phase tracking: compare fulfilled items to total original order
        this.totalOrderLength = this.originalOrder.length;
        this.phase = 1;

        // Wave summoning — always active, every 5 seconds
        this.waveTimer = 0;
        this.waveInterval = 5000;
        this.waveSize = 2;

        // Reflected food speed (downward toward chef)
        this.reflectedSpeed = 300;

        // Track Ramsay's summoned minions
        this.minions = [];
    }

    /**
     * Calculate current phase based on order progress.
     * Phase 2 starts at ~60% completion, Phase 3 at ~80%.
     */
    updatePhase() {
        const fulfilled = this.totalOrderLength - this.order.length;
        const progress = fulfilled / this.totalOrderLength;

        if (progress >= 0.8) {
            this.phase = 3;
            this.waveSize = 3; // Larger waves
            this.bossSpeed = 250; // Faster movement
            this.reflectedSpeed = 350; // Faster reflects
        } else if (progress >= 0.6) {
            this.phase = 2;
            this.waveSize = 2;
        }
    }

    /**
     * Override: on wrong food, Ramsay throws the food back as
     * a green-tinted enemy projectile.
     * @param {string} foodType - The wrong food type that was thrown
     */
    onWrongFood(foodType) {
        // Reflect the food back toward the chef as an enemy projectile
        this.scene.spawnEnemyProjectile(
            this.x, this.y,
            foodType,     // Use the same food sprite
            this.reflectedSpeed,
            true          // Tint green to distinguish from player food
        );
    }

    /**
     * Override: food must match the NEXT item in the order (order[0]).
     * If the food is out of order (doesn't match the first item),
     * Ramsay throws it back as a green-tinted enemy projectile.
     * Only the exact next item in sequence counts as correct.
     * @param {string} foodType - The food type of the projectile
     * @returns {string} "correct", "wrong", or "none"
     */
    hitByFood(foodType) {
        if (!this.isAlive) return "none";

        // Strict in-order check: only the first (next) item counts
        if (this.order[0] === foodType) {
            // Correct food: remove the first item from the order
            this.order.splice(0, 1);

            // Destroy the first order icon
            if (this.orderIcons.length > 0) {
                this.orderIcons[0].destroy();
                this.orderIcons.splice(0, 1);
            }

            this.scene.sound.play("bite", { volume: 0.25 });
            this.pointsEarned += 25;

            // Check if order is fully completed
            if (this.order.length === 0) {
                this.completeOrder();
            }

            // Update phase tracking while still alive
            if (this.isAlive) {
                this.updatePhase();
            }

            return "correct";
        } else {
            // Out of order: Ramsay throws it back as a projectile
            this.onWrongFood(foodType);
            return "wrong";
        }
    }

    /**
     * Bosses don't escape — they stay near the top.
     */
    escape() {
        // Bosses don't escape
    }

    /**
     * Summon a wave of regular enemies during phases 2 and 3.
     */
    summonWave() {
        const enemyTypes = ["karen", "kid", "businessman"];
        for (let i = 0; i < this.waveSize; i++) {
            const spawnX = 100 + Math.random() * 600;
            const spawnY = 80;
            const type = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];

            const enemy = this.scene.spawnBossMinion(spawnX, spawnY, type, () => {
                const idx = this.minions.indexOf(enemy);
                if (idx !== -1) this.minions.splice(idx, 1);
            });

            if (enemy) {
                this.minions.push(enemy);
            }
        }
    }

    /**
     * Update: horizontal movement, wave summoning in phases 2/3.
     * @param {number} time - Current time in ms
     * @param {number} delta - Frame delta in ms
     */
    update(time, delta) {
        if (!this.isAlive) return;

        const dt = delta / 1000;

        // Horizontal patrol movement
        this.x += this.horizontalDirection * this.bossSpeed * dt;
        const halfW = this.displayWidth / 2;
        if (this.x < halfW + 50) {
            this.x = halfW + 50;
            this.horizontalDirection = 1;
        } else if (this.x > 800 - halfW - 50) {
            this.x = 800 - halfW - 50;
            this.horizontalDirection = -1;
        }

        // Summon waves every 5 seconds (all phases)
        this.waveTimer += delta;
        if (this.waveTimer >= this.waveInterval) {
            this.waveTimer = 0;
            this.summonWave();
        }
        // Clean up dead minions from tracking
        this.minions = this.minions.filter(e => e.isAlive);

        // Update order icons to track position
        this.updateOrderIcons();
    }
}
