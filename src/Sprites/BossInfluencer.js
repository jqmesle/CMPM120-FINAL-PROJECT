/**
 * BossInfluencer.js — Level 1 Boss
 *
 * Theme: Social media chaos.
 * Cycles between two phases:
 *   1. SUMMONING: Spawns a wave of Karen/Kid enemies. Invulnerable while
 *      summoned enemies are alive. Moves horizontally at the top.
 *   2. PHONE_BREAK: Stops moving, becomes vulnerable. Player can serve
 *      the correct food during this window. Lasts ~4 seconds.
 *
 * After the phone break ends, the Influencer summons the next wave
 * and becomes invulnerable again. Repeat until order is completed.
 *
 * Gameplay purpose: Target prioritization and wave management.
 */
class BossInfluencer extends BaseEnemy {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {object} config - Boss configuration
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, {
            ...config,
            spriteKey: "influencer",
            scale: 0.35
        });

        // Boss movement
        this.bossSpeed = 150; // Horizontal movement speed
        this.horizontalDirection = 1;

        // Phase state machine
        this.phase = "SUMMONING"; // SUMMONING or PHONE_BREAK
        this.isVulnerable = false;

        // Wave management
        this.waveEnemies = []; // Track currently alive summoned enemies
        this.waveSize = 2; // Number of enemies per wave
        this.spawnWave();

        // Phone break timer
        this.phoneBreakTimer = 0;
        this.phoneBreakDuration = 3000; // 3 seconds

        // Visual indicator for phone break
        this.phoneIndicator = null;
    }

    /**
     * Spawn a wave of regular enemies (Karen/Kid).
     * The Influencer is invulnerable while any wave enemy is alive.
     */
    spawnWave() {
        this.phase = "SUMMONING";
        this.isVulnerable = false;

        for (let i = 0; i < this.waveSize; i++) {
            const spawnX = 100 + Math.random() * 600;
            const spawnY = 80;
            const type = Math.random() < 0.5 ? "karen" : "kid";

            // Delegate to the scene's enemy spawn method for boss minions
            const enemy = this.scene.spawnBossMinion(spawnX, spawnY, type, () => {
                // When this minion is defeated, remove it from the wave list
                const idx = this.waveEnemies.indexOf(enemy);
                if (idx !== -1) this.waveEnemies.splice(idx, 1);
            });

            if (enemy) {
                this.waveEnemies.push(enemy);
            }
        }
    }

    /**
     * Start the phone break (vulnerable phase).
     * The Influencer stops moving and can be hit with correct food.
     */
    startPhoneBreak() {
        this.phase = "PHONE_BREAK";
        this.isVulnerable = true;
        this.phoneBreakTimer = 0;

        // Visual indicator: small rectangle near the boss to show vulnerability
        this.phoneIndicator = this.scene.add.image(
            this.x + 30, this.y - 20, "phone"
        ).setScale(.25).setDepth(9);
    }

    /**
     * End the phone break and spawn the next wave.
     */
    endPhoneBreak() {
        this.isVulnerable = false;
        if (this.phoneIndicator) {
            this.phoneIndicator.destroy();
            this.phoneIndicator = null;
        }
        this.spawnWave();
    }

    /**
     * Override: only accept food hits when vulnerable.
     * During the summoning phase, food has no effect.
     * @param {string} foodType - The food type of the projectile
     * @returns {string} "correct", "wrong", or "none"
     */
    hitByFood(foodType) {
        if (!this.isAlive || !this.isVulnerable) return "none";

        // Use the base class hit logic when vulnerable
        return super.hitByFood(foodType);
    }

    /**
     * Override: wrong food during phone break just gets consumed.
     * No speed penalty since the boss doesn't move downward.
     * @param {string} _foodType - The wrong food type
     */
    onWrongFood(_foodType) {
        // No penalty — the bullet is consumed but nothing happens
    }

    /**
     * Bosses don't escape — they stay near the top.
     * Override to prevent escape behavior.
     */
    escape() {
        // Bosses don't escape off the bottom
    }

    /**
     * Update: move horizontally, manage phase transitions.
     * @param {number} time - Current time in ms
     * @param {number} delta - Frame delta in ms
     */
    update(time, delta) {
        if (!this.isAlive) return;

        const dt = delta / 1000;

        if (this.phase === "SUMMONING") {
            // Move horizontally while invulnerable
            this.x += this.horizontalDirection * this.bossSpeed * dt;
            const halfW = this.displayWidth / 2;
            if (this.x < halfW + 50) {
                this.x = halfW + 50;
                this.horizontalDirection = 1;
            } else if (this.x > 800 - halfW - 50) {
                this.x = 800 - halfW - 50;
                this.horizontalDirection = -1;
            }

            // Check if all wave enemies are defeated → start phone break
            this.waveEnemies = this.waveEnemies.filter(e => e.isAlive);
            if (this.waveEnemies.length === 0) {
                this.startPhoneBreak();
            }
        } else if (this.phase === "PHONE_BREAK") {
            // Stay still during phone break, count down timer
            this.phoneBreakTimer += delta;
            if (this.phoneBreakTimer >= this.phoneBreakDuration) {
                this.endPhoneBreak();
            }
        }

        // Update order icons and phone indicator position
        this.updateOrderIcons();
        if (this.phoneIndicator) {
            this.phoneIndicator.setPosition(this.x + 30, this.y - 20);
        }
    }

    /**
     * Clean up: destroy phone indicator and wave references.
     */
    destroy(fromScene) {
        if (this.phoneIndicator) {
            this.phoneIndicator.destroy();
        }
        super.destroy(fromScene);
    }
}
