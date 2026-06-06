/**
 * BossHealthInspector.js — Level 2 Boss
 *
 * Theme: Restaurant inspection pressure.
 * Moves left and right near the top of the screen while firing
 * notepad (citation) projectiles in short random bursts of 3-5.
 *
 * The player must serve the correct order WHILE dodging citations.
 * Gameplay purpose: Tests multitasking — serving and dodging simultaneously.
 */
class BossHealthInspector extends BaseEnemy {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {object} config - Boss configuration
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, {
            ...config,
            tint: 0xb87333,
            scale: 0.35
        });

        // Boss movement
        this.bossSpeed = 200;
        this.horizontalDirection = 1;

        // Always vulnerable
        this.isVulnerable = true;

        // Burst firing state
        this.fireTimer = 0;
        this.fireInterval = 2000; // Time between bursts
        this.burstCount = 0; // Shots remaining in current burst
        this.burstDelay = 0; // Timer between shots within a burst
        this.burstShotInterval = 150; // ms between shots in a burst
        this.projectileSpeed = 300;
    }

    /**
     * Override: always accept food hits.
     */
    hitByFood(foodType) {
        if (!this.isAlive) return "none";
        return super.hitByFood(foodType);
    }

    /**
     * Wrong food: increases horizontal patrol speed.
     */
    onWrongFood(_foodType) {
        this.bossSpeed += 15;
    }

    /**
     * Bosses don't escape.
     */
    escape() {
        // Bosses don't escape off the bottom
    }

    /**
     * Fire a notepad/citation projectile downward with slight random spread.
     */
    fireCitation() {
        const spread = Phaser.Math.Between(-30, 30);
        this.scene.spawnEnemyProjectile(
            this.x + spread, this.y, "notepad", this.projectileSpeed, false
        );
    }

    /**
     * Start a new burst of 3-5 citations.
     */
    startBurst() {
        this.burstCount = Phaser.Math.Between(3, 5);
        this.burstDelay = 0;
        this.fireCitation();
        this.burstCount--;
    }

    /**
     * Update: move horizontally, fire citation bursts.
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

        // Burst firing logic
        if (this.burstCount > 0) {
            // Currently in a burst — fire remaining shots with short delay
            this.burstDelay += delta;
            if (this.burstDelay >= this.burstShotInterval) {
                this.burstDelay = 0;
                this.fireCitation();
                this.burstCount--;
            }
        } else {
            // Not in a burst — count down to next burst
            this.fireTimer += delta;
            if (this.fireTimer >= this.fireInterval) {
                this.fireTimer = 0;
                this.startBurst();
            }
        }

        // Update order icons to track position
        this.updateOrderIcons();
    }
}
