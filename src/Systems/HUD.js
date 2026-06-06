/**
 * HUD.js — Heads-Up Display manager
 *
 * Manages the game's UI elements:
 *   - Title text ("Feeding Frenzy")
 *   - Score display (bitmap text, "Score <number>")
 *   - Lives display (row of star icons)
 *   - Game Over / Complete overlay with RESET button
 *
 * Stars are destroyed right-to-left when the player loses a life.
 * The score display updates whenever the player scores points.
 */
class HUD {
    /**
     * @param {Phaser.Scene} scene - The game scene
     * @param {number} startingLives - Initial number of lives (default 5)
     */
    constructor(scene, startingLives = 5) {
        this.scene = scene;
        this.lives = startingLives;
        this.score = 0;
        this.stars = [];

        // Title text: "Feeding Frenzy" at (10, 5), Times serif, 24px
        this.titleText = scene.add.text(10, 5, "Feeding Frenzy", {
            fontFamily: "Times, serif",
            fontSize: "24px",
            color: "#ffffff"
        }).setDepth(20);

        // Score display: bitmap text at (580, 0)
        this.scoreText = scene.add.bitmapText(580, 0, "rocketSquare", "Score 0", 24)
            .setDepth(20);

        // Level indicator
        this.levelText = scene.add.bitmapText(580, 28, "rocketSquare", "Level 1", 20)
            .setDepth(20);

        // Lives display: row of star icons at y=40, starting x=120, spaced 40px
        this.createStars();

        // Game over / complete overlay (initially hidden)
        this.overlayGroup = null;
    }

    /**
     * Create the star icons for the lives display.
     * Stars start at x=120, y=40, spaced 40px apart.
     */
    createStars() {
        for (let i = 0; i < this.lives; i++) {
            const star = this.scene.add.image(120 + i * 20, 40, "star");
            star.setScale(0.15);
            star.setDepth(20);
            this.stars.push(star);
        }
    }

    /**
     * Add points to the score and update the display.
     * @param {number} points - Points to add (typically 25 per food item)
     */
    addScore(points) {
        this.score += points;
        this.scoreText.setText("Score " + this.score);
    }

    /**
     * Update the level display.
     * @param {number} level - Current level number
     */
    setLevel(level) {
        this.levelText.setText("Level " + level);
    }

    /**
     * Remove one life (star). Stars are removed right-to-left.
     * @returns {number} Remaining lives after removal
     */
    loseLife() {
        this.lives--;
        // Remove the rightmost star
        if (this.stars.length > 0) {
            const star = this.stars.pop();
            star.destroy();
        }
        return this.lives;
    }

    /**
     * Add one life (star back) if below maximum.
     * Star is appended to the right end of the row.
     * @returns {number} Remaining lives after gain
     */
    gainLife() {
        if (this.lives >= 5) return this.lives;
        this.lives++;
        const star = this.scene.add.image(120 + (this.lives - 1) * 20, 40, "star");
        star.setScale(0.15);
        star.setDepth(20);
        this.stars.push(star);
        return this.lives;
    }

    /**
     * Show the "GAME OVER" screen with a RESET button.
     * Clicking RESET restarts the entire scene.
     */
    showGameOver() {
        this.createOverlay("GAME OVER", "#ff0000");
    }

    /**
     * Show the "COMPLETE" screen with a RESET button.
     * Displayed when the player defeats the final boss.
     */
    showComplete() {
        this.createOverlay("COMPLETE", "#00ff00");
    }

    /**
     * Create the end-of-game overlay with a title and RESET button.
     * @param {string} titleText - "GAME OVER" or "COMPLETE"
     * @param {string} color - Text color for the title
     */
    createOverlay(titleText, color) {
        // Dark semi-transparent background
        const bg = this.scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.7)
            .setDepth(30);

        // Title text centered on screen with color-coded tint
        const title = this.scene.add.bitmapText(400, 250, "rocketSquare", titleText, 48)
            .setOrigin(0.5)
            .setDepth(31)
            .setTint(color === "#ff0000" ? 0xff0000 : 0x00ff00);

        // RESET button
        const resetBtn = this.scene.add.bitmapText(400, 320, "rocketSquare", "RESET", 32)
            .setOrigin(0.5)
            .setDepth(31);

        // Make RESET button interactive
        resetBtn.setInteractive({ useHandCursor: true });

        resetBtn.on("pointerover", () => {
            resetBtn.setTint(0xffff00); // Yellow highlight on hover
        });

        resetBtn.on("pointerout", () => {
            resetBtn.clearTint();
        });

        resetBtn.on("pointerdown", () => {
            this.scene.sound.stopAll();
            this.scene.scene.start("menuScene");
        });

        // Store references for cleanup
        this.overlayGroup = { bg, title, resetBtn };
    }
}
