/**
 * MenuScene.js — Title screen / main menu
 *
 * Shows the game title and a START button.
 * Clicking START transitions to GameScene.
 */
class MenuScene extends Phaser.Scene {
    constructor() {
        super("menuScene");
    }

    preload() {
        this.load.setPath("./assets/");
        this.load.image("background", "background.png");
        this.load.bitmapFont(
            "rocketSquare",
            "KennyRocketSquare_0.png",
            "KennyRocketSquare.fnt"
        );
    }

    create() {
        this.add.image(400, 300, "background").setDepth(0);

        const title = this.add.bitmapText(400, 200, "rocketSquare", "Feeding Frenzy", 48)
            .setOrigin(0.5)
            .setDepth(10);

        const highScore = parseInt(localStorage.getItem("feedingFrenzyHighScore")) || 0;
        this.add.bitmapText(400, 260, "rocketSquare", "High Score: " + highScore, 28)
            .setOrigin(0.5)
            .setDepth(10)
            .setTint(0xffff00);

        const startBtn = this.add.bitmapText(400, 340, "rocketSquare", "START", 36)
            .setOrigin(0.5)
            .setDepth(10);

        startBtn.setInteractive({ useHandCursor: true });

        startBtn.on("pointerover", () => {
            startBtn.setTint(0xffff00);
        });

        startBtn.on("pointerout", () => {
            startBtn.clearTint();
        });

        startBtn.on("pointerdown", () => {
            this.scene.start("gameScene");
        });
    }
}
