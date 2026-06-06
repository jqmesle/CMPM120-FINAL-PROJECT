/**
 * Karen.js — Basic projectile enemy
 *
 * Weaves left and right while advancing downward.
 * Fires notepad projectiles at the chef periodically.
 * Wrong food: speed increases by 50 px/s per hit.
 * Teaches dodging while serving.
 */
class Karen extends BaseEnemy {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {object} config - Enemy configuration (extends BaseEnemy config)
     */
    constructor(scene, x, y, config) {
        super(scene, x, y, {
            ...config,
            spriteKey: "karen",
            scale: 0.5
        });

        // Weaving movement state
        this.weaveTimer = 0;
        this.weaveFrequency = 0.003; // How fast the sine wave oscillates
        this.weaveAmplitude = 80; // Horizontal weave range in px
        this.startX = x; // Center point of the weave

        // Clamp weave center to keep Karen on screen
        const halfW = (0.25 * this.width) / 2; // approximate at scale 0.25
        if (this.startX - this.weaveAmplitude < halfW) {
            this.startX = halfW + this.weaveAmplitude;
        }
        if (this.startX + this.weaveAmplitude > 800 - halfW) {
            this.startX = 800 - halfW - this.weaveAmplitude;
        }

        // Notepad firing state
        this.fireTimer = 0;
        this.fireInterval = 3000; // Fire every 3 seconds
    }

    /**
     * Update: weave horizontally, advance downward, fire notepads.
     * @param {number} time - Current time in ms
     * @param {number} delta - Frame delta in ms
     */
    update(time, delta) {
        if (!this.isAlive) return;

        const dt = delta / 1000;

        // Weave horizontally using a sine wave
        this.weaveTimer += delta;
        this.x = this.startX + Math.sin(this.weaveTimer * this.weaveFrequency) * this.weaveAmplitude;

        // Boundary check: keep Karen on screen
        const halfW = this.displayWidth / 2;
        if (this.x < halfW) this.x = halfW;
        if (this.x > 800 - halfW) this.x = 800 - halfW;

        // Advance downward at current speed (base + penalties)
        this.y += this.speed * dt;

        // Fire notepad projectile at intervals
        this.fireTimer += delta;
        if (this.fireTimer >= this.fireInterval) {
            this.fireTimer = 0;
            this.fireNotepad();
        }

        // Update order icons to track position
        this.updateOrderIcons();

        // Check escape
        if (this.y > 600) {
            this.escape();
        }
    }

    /**
     * Fire a notepad projectile downward from Karen's position.
     */
    fireNotepad() {
        const speed = 250; // px/s downward
        this.scene.spawnEnemyProjectile(this.x, this.y, "notepad", speed, false);
    }
}
