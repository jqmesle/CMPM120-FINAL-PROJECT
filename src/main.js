/**
 * main.js — Phaser game configuration and initialization
 *
 * Creates the Phaser.Game instance with an 800×600 canvas.
 * Uses Phaser v3.50 with no physics engine (collisions are manual).
 * The single scene is GameScene, which handles all gameplay.
 */

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: "phaser-game",
    scene: [MenuScene, GameScene]
};

const game = new Phaser.Game(config);