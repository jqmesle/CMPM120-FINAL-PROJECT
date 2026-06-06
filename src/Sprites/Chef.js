/**
 * Chef.js — Player character sprite
 *
 * The chef sits at the bottom of the screen and can move left/right
 * with A/D keys, sprint with Shift, and fire food projectiles with J/K/L.
 */
class Chef extends Phaser.GameObjects.Sprite {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} x - Initial x position
     * @param {number} y - Initial y position
     * @param {number} playerSpeed - Base movement speed in px/s
     */
    constructor(scene, x, y, playerSpeed) {
        super(scene, x, y, "chef");
        scene.add.existing(this);

        this.setScale(0.1);
        this.setDepth(10);

        this.baseSpeed = playerSpeed;
        this.sprintSpeed = 600;
        this.currentSpeed = playerSpeed;

        // Input keys
        this.keyA = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        this.keyShift = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
        this.keyJ = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
        this.keyK = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
        this.keyL = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L);

        // Track which keys were just pressed this frame
        this.fireActions = [];
    }

    /**
     * Update base speed when leveling up.
     * @param {number} speed - New base speed in px/s
     */
    setBaseSpeed(speed) {
        this.baseSpeed = speed;
    }

    /**
     * Called each frame. Handles movement, sprinting, and fire key detection.
     * @param {number} time - Current time in ms
     * @param {number} delta - Frame delta in ms
     * @returns {string[]} Array of food types fired this frame
     */
    update(time, delta) {
        this.fireActions = [];
        const dt = delta / 1000;

        // Sprint: override speed while Shift is held
        if (this.keyShift.isDown) {
            this.currentSpeed = this.sprintSpeed;
        } else {
            this.currentSpeed = this.baseSpeed;
        }

        // Horizontal movement
        if (this.keyA.isDown) {
            this.x -= this.currentSpeed * dt;
        }
        if (this.keyD.isDown) {
            this.x += this.currentSpeed * dt;
        }

        // Boundary: keep chef fully on screen
        const halfW = this.displayWidth / 2;
        if (this.x < halfW) this.x = halfW;
        if (this.x > 800 - halfW) this.x = 800 - halfW;

        // Fire keys (single press only)
        if (Phaser.Input.Keyboard.JustDown(this.keyJ)) {
            this.fireActions.push("burger");
        }
        if (Phaser.Input.Keyboard.JustDown(this.keyK)) {
            this.fireActions.push("drink");
        }
        if (Phaser.Input.Keyboard.JustDown(this.keyL)) {
            this.fireActions.push("fries");
        }

        return this.fireActions;
    }
}
