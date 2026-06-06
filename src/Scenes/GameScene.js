/**
 * GameScene.js — Main game scene
 *
 * Orchestrates all gameplay systems: the chef, enemies, bosses,
 * projectiles, collisions, HUD, and level progression.
 *
 * Wave-based level system: each level spawns a fixed number of enemies
 * on a timer. When all enemies are cleared, the boss spawns.
 * Defeating the boss advances to the next level.
 */
class GameScene extends Phaser.Scene {
    constructor() {
        super("gameScene");
    }

    // ─── Asset Loading ──────────────────────────────────────────────

    preload() {
        this.load.setPath("./assets/");

        // Sprites
        this.load.image("chef", "quentin-nicolson-chef-idle.gif");
        this.load.image("fatguypixel", "fatguypixel.png");
        this.load.image("burger", "food_starter_pack004.png");
        this.load.image("drink", "food_starter_pack008.png");
        this.load.image("fries", "food_starter_pack001.png");
        this.load.image("star", "star.png");
        this.load.image("notepad", "Notepad.png");
        this.load.image("phone", "phone.png");
        this.load.image("background", "background.png");
        this.load.image("businessman", "business-man.png");
        this.load.image("influencer", "influencer.png");
        this.load.image("gordan", "Gordan.png");
        this.load.image("karen", "karen.png");
        this.load.image("kid", "kid.png");

        // Puff animation frames
        this.load.image("whitePuff00", "whitePuff00.png");
        this.load.image("whitePuff01", "whitePuff01.png");
        this.load.image("whitePuff02", "whitePuff02.png");
        this.load.image("whitePuff03", "whitePuff03.png");

        // Bitmap font
        this.load.bitmapFont(
            "rocketSquare",
            "KennyRocketSquare_0.png",
            "KennyRocketSquare.fnt"
        );

        // Audio
        this.load.audio("bgm", "8bitmusic.mp3");
        this.load.audio("throw", "throw.mp3");
        this.load.audio("bite", "bite.mp3");
        this.load.audio("bell", "bell.mp3");
    }

    // ─── Scene Setup ────────────────────────────────────────────────

    create() {
        // Background
        this.add.image(400, 300, "background").setDepth(0);

        // Game state flags
        this.gameOver = false;
        this.gameWon = false;

        // Level manager tracks progression, speeds, enemy pools
        this.levelManager = new LevelManager(this);

        // Chef player at the bottom center
        this.chef = new Chef(
            this, 400, 560, this.levelManager.playerSpeed
        );

        // HUD (score, lives, title)
        this.hud = new HUD(this, 5);

        // Projectile arrays
        this.foodBullets = [];
        this.enemyBullets = [];

        // Active enemies (multiple on screen during waves)
        this.activeEnemies = [];

        // Boss tracking
        this.activeBoss = null;
        this.bossMinions = [];

        // Spawn timer for wave-based enemy spawning
        this.spawnTimer = null;

        // Set initial HUD level display
        this.hud.setLevel(this.levelManager.currentLevel);

        // Start the first wave
        this.startWave();

        // Start background music (loops at low volume)
        this.bgm = this.sound.add("bgm", { loop: true, volume: 0.15 });
        this.bgm.play();
    }

    // ─── Puff Animation ─────────────────────────────────────────────

    /**
     * Play the puff effect at a position using a frame-by-frame timer,
     * then invoke a callback when complete.
     * @param {number} x - X position
     * @param {number} y - Y position
     * @param {function} onComplete - Callback after puff finishes
     */
    playPuffAnimation(x, y, onComplete) {
        const frames = ["whitePuff00", "whitePuff01", "whitePuff02", "whitePuff03"];
        const puff = this.add.image(x, y, "whitePuff00")
            .setScale(0.25)
            .setDepth(15);

        let frameIndex = 0;
        let cycleCount = 0;
        const frameDuration = 50;
        const maxCycles = 5;

        this.time.addEvent({
            delay: frameDuration,
            repeat: 4 * maxCycles - 1,
            callback: () => {
                frameIndex++;
                if (frameIndex >= 4) {
                    frameIndex = 0;
                    cycleCount++;
                }
                if (cycleCount >= maxCycles) {
                    puff.destroy();
                    if (onComplete) onComplete();
                    return;
                }
                puff.setTexture(frames[frameIndex]);
            }
        });
    }

    // ─── Wave Management ────────────────────────────────────────────

    /**
     * Start spawning enemies for the current level's wave.
     * Sets up a repeating timer that spawns one enemy per interval.
     */
    startWave() {
        this.levelManager.resetWave();

        // Spawn the first enemy immediately
        this.spawnRegularEnemy();

        // Set up timer for subsequent spawns
        this.spawnTimer = this.time.addEvent({
            delay: this.levelManager.spawnInterval,
            callback: () => {
                if (this.gameOver || this.gameWon) return;
                if (this.levelManager.isWaveSpawningComplete()) {
                    // All enemies spawned — stop the timer
                    if (this.spawnTimer) {
                        this.spawnTimer.remove();
                        this.spawnTimer = null;
                    }
                    return;
                }
                this.spawnRegularEnemy();
            },
            loop: true
        });
    }

    /**
     * Check if the wave is cleared and trigger the boss if so.
     */
    checkWaveCleared() {
        if (this.levelManager.bossActive) return;
        if (!this.levelManager.isWaveCleared()) return;
        if (this.activeEnemies.length > 0) return;

        // Wave cleared — spawn the boss
        this.spawnBoss();
    }

    // ─── Spawning ───────────────────────────────────────────────────

    /**
     * Spawn a new regular enemy based on the current level's pool.
     * Enemies are added to the activeEnemies array.
     */
    spawnRegularEnemy() {
        if (this.levelManager.bossActive) return;
        if (this.levelManager.isWaveSpawningComplete()) return;

        const type = this.levelManager.getRandomEnemyType();
        const orderLength = this.levelManager.getOrderLength(type);
        const order = BaseEnemy.generateOrder(orderLength);
        const spawnX = Phaser.Math.Between(50, 750);
        const spawnY = 80;
        const speed = this.levelManager.customerSpeed;

        this.levelManager.recordSpawn();

        const config = {
            order: order,
            speed: speed,
            onDefeat: () => {
                this.levelManager.recordCleared();
                if (!this.gameOver && !this.gameWon) {
                    this.checkWaveCleared();
                }
            },
            onEscape: () => {
                const remaining = this.hud.loseLife();
                this.levelManager.recordCleared();
                if (remaining <= 0) {
                    this.triggerGameOver();
                } else if (!this.gameOver && !this.gameWon) {
                    this.checkWaveCleared();
                }
            }
        };

        let enemy;
        switch (type) {
            case "karen":
                enemy = new Karen(this, spawnX, spawnY, config);
                break;
            case "businessman":
                enemy = new Businessman(this, spawnX, spawnY, config);
                break;
            case "kid":
                enemy = new Kid(this, spawnX, spawnY, config);
                break;
        }

        this.activeEnemies.push(enemy);
    }

    /**
     * Spawn the boss for the current level.
     * Regular enemy spawning stops.
     */
    spawnBoss() {
        this.levelManager.activateBoss();

        // Stop the spawn timer if still running
        if (this.spawnTimer) {
            this.spawnTimer.remove();
            this.spawnTimer = null;
        }

        const bossType = this.levelManager.getBossType();
        const orderLength = this.levelManager.getBossOrderLength();
        const order = BaseEnemy.generateOrder(orderLength);
        const bossX = 400;
        const bossY = 100;

        const config = {
            order: order,
            speed: 0,
            onDefeat: () => {
                this.activeBoss = null;
                this.hud.gainLife();
                const result = this.levelManager.onBossDefeated();
                if (result === "game_won") {
                    this.triggerGameWon();
                } else if (result === "next_level") {
                    this.chef.setBaseSpeed(this.levelManager.playerSpeed);
                    this.hud.setLevel(this.levelManager.currentLevel);
                    this.startWave();
                }
            },
            onEscape: () => {
                // Bosses don't escape
            }
        };

        switch (bossType) {
            case "influencer":
                this.activeBoss = new BossInfluencer(this, bossX, bossY, config);
                break;
            case "healthInspector":
                this.activeBoss = new BossHealthInspector(this, bossX, bossY, config);
                break;
            case "gordonRamsay":
                this.activeBoss = new BossGordonRamsay(this, bossX, bossY, config);
                break;
        }
    }

    /**
     * Spawn a boss minion (used by Influencer and Gordon Ramsay).
     * @param {number} x - Spawn x position
     * @param {number} y - Spawn y position
     * @param {string} type - "karen", "kid", or "businessman"
     * @param {function} onDeath - Called when this minion is defeated or escapes
     * @returns {BaseEnemy} The spawned minion
     */
    spawnBossMinion(x, y, type, onDeath) {
        const orderLength = 1;
        const order = BaseEnemy.generateOrder(orderLength);
        const speed = this.levelManager.customerSpeed;

        const config = {
            order: order,
            speed: speed,
            onDefeat: () => {
                if (onDeath) onDeath();
            },
            onEscape: () => {
                const remaining = this.hud.loseLife();
                if (onDeath) onDeath();
                if (remaining <= 0) {
                    this.triggerGameOver();
                }
            }
        };

        let minion;
        switch (type) {
            case "karen":
                minion = new Karen(this, x, y, config);
                break;
            case "businessman":
                minion = new Businessman(this, x, y, config);
                break;
            case "kid":
                minion = new Kid(this, x, y, config);
                break;
            default:
                minion = new Karen(this, x, y, config);
        }

        this.bossMinions.push(minion);
        return minion;
    }

    /**
     * Fire a food projectile from the chef.
     * @param {string} foodType - "burger", "drink", or "fries"
     */
    spawnFoodBullet(foodType) {
        const activeCount = this.foodBullets.filter(b => b.active).length;
        if (activeCount >= 10) return;

        const spawnX = this.chef.x;
        const spawnY = this.chef.y - this.chef.displayHeight / 2;

        const bullet = new FoodProjectile(this, spawnX, spawnY, foodType);
        this.foodBullets.push(bullet);

        this.sound.play("throw", { volume: 0.25 });
    }

    /**
     * Spawn an enemy projectile (notepad or reflected food).
     * @param {number} x - Spawn x
     * @param {number} y - Spawn y
     * @param {string} assetKey - Texture key
     * @param {number} speed - Downward speed in px/s
     * @param {boolean} isReflected - True for green-tinted reflected food
     */
    spawnEnemyProjectile(x, y, assetKey, speed, isReflected) {
        const bullet = new EnemyProjectile(this, x, y, assetKey, speed, isReflected);
        this.enemyBullets.push(bullet);
    }

    // ─── Game State ─────────────────────────────────────────────────

    /**
     * Trigger the game over state. Stops gameplay and shows the overlay.
     */
    triggerGameOver() {
        this.gameOver = true;

        // Stop spawn timer
        if (this.spawnTimer) {
            this.spawnTimer.remove();
            this.spawnTimer = null;
        }

        // Hide all active enemies
        for (const enemy of this.activeEnemies) {
            if (enemy.isAlive) {
                enemy.setVisible(false);
                enemy.destroyOrderIcons();
            }
        }

        // Hide boss
        if (this.activeBoss && this.activeBoss.isAlive) {
            this.activeBoss.setVisible(false);
            this.activeBoss.destroyOrderIcons();
        }

        // Hide boss minions
        for (const minion of this.bossMinions) {
            if (minion.isAlive) {
                minion.setVisible(false);
                minion.destroyOrderIcons();
            }
        }

        this.hud.showGameOver();
        this.saveHighScore();
    }

    /**
     * Trigger the game won state. Stops gameplay and shows the overlay.
     */
    triggerGameWon() {
        this.gameWon = true;

        // Stop spawn timer
        if (this.spawnTimer) {
            this.spawnTimer.remove();
            this.spawnTimer = null;
        }

        // Hide any remaining enemies
        for (const enemy of this.activeEnemies) {
            if (enemy.isAlive) {
                enemy.setVisible(false);
                enemy.destroyOrderIcons();
            }
        }

        // Hide boss minions
        for (const minion of this.bossMinions) {
            if (minion.isAlive) {
                minion.setVisible(false);
                minion.destroyOrderIcons();
            }
        }

        this.hud.showComplete();
        this.saveHighScore();
    }

    saveHighScore() {
        const current = this.hud.score;
        const stored = parseInt(localStorage.getItem("feedingFrenzyHighScore")) || 0;
        if (current > stored) {
            localStorage.setItem("feedingFrenzyHighScore", current);
        }
    }

    // ─── Main Update Loop ───────────────────────────────────────────

    update(time, delta) {
        if (this.gameOver || this.gameWon) return;

        // 1. Update chef (movement, input) and get fire actions
        const fireActions = this.chef.update(time, delta);

        // 2. Process fire actions (spawn food bullets)
        for (const foodType of fireActions) {
            this.spawnFoodBullet(foodType);
        }

        // 3. Update all food projectiles
        this.updateFoodBullets(time, delta);

        // 4. Update all enemy projectiles
        this.updateEnemyBullets(time, delta);

        // 5. Update all active regular enemies
        this.updateActiveEnemies(time, delta);

        // 6. Update boss (if active)
        if (this.activeBoss && this.activeBoss.isAlive) {
            this.activeBoss.update(time, delta);
        }

        // 7. Update boss minions
        this.updateBossMinions(time, delta);

        // 8. Check all collisions
        this.checkCollisions();

        // 9. Clean up inactive projectiles and dead enemies
        this.cleanupProjectiles();
        this.cleanupEnemies();
    }

    // ─── Projectile Updates ─────────────────────────────────────────

    updateFoodBullets(time, delta) {
        for (const bullet of this.foodBullets) {
            if (bullet.active) {
                bullet.update(time, delta);
            }
        }
    }

    updateEnemyBullets(time, delta) {
        for (const bullet of this.enemyBullets) {
            if (bullet.active) {
                bullet.update(time, delta);
            }
        }
    }

    /**
     * Update all active regular enemies and remove dead ones from the array.
     */
    updateActiveEnemies(time, delta) {
        for (const enemy of this.activeEnemies) {
            if (enemy.isAlive) {
                enemy.update(time, delta);
            }
        }
    }

    updateBossMinions(time, delta) {
        for (const minion of this.bossMinions) {
            if (minion.isAlive) {
                minion.update(time, delta);
            }
        }
        this.bossMinions = this.bossMinions.filter(m => m.isAlive);
    }

    /**
     * Remove destroyed/deactivated projectiles from arrays.
     */
    cleanupProjectiles() {
        this.foodBullets = this.foodBullets.filter(b => {
            if (!b.active) {
                b.destroy();
                return false;
            }
            return true;
        });

        this.enemyBullets = this.enemyBullets.filter(b => {
            if (!b.active) {
                b.destroy();
                return false;
            }
            return true;
        });
    }

    /**
     * Remove dead enemies from the activeEnemies array.
     */
    cleanupEnemies() {
        this.activeEnemies = this.activeEnemies.filter(e => e.isAlive);
    }

    // ─── Collision Detection ─────────────────────────────────────────

    /**
     * Check all collisions each frame using center-based AABB.
     */
    checkCollisions() {
        // Food bullets vs. all active regular enemies
        for (const enemy of this.activeEnemies) {
            if (enemy.isAlive) {
                this.checkFoodBulletsVsTarget(enemy);
            }
        }

        // Food bullets vs. boss
        if (this.activeBoss && this.activeBoss.isAlive) {
            this.checkFoodBulletsVsTarget(this.activeBoss);
        }

        // Food bullets vs. boss minions
        for (const minion of this.bossMinions) {
            if (minion.isAlive) {
                this.checkFoodBulletsVsTarget(minion);
            }
        }

        // Enemy projectiles vs. chef
        this.checkEnemyBulletsVsChef();
    }

    /**
     * Check all food bullets against a target (enemy, boss, or minion).
     * @param {BaseEnemy} target
     */
    checkFoodBulletsVsTarget(target) {
        for (const bullet of this.foodBullets) {
            if (!bullet.active) continue;
            if (!Collision.checkOverlap(bullet, target)) continue;

            const result = target.hitByFood(bullet.foodType);

            if (result !== "none") {
                bullet.onHit();
                if (result === "correct") {
                    this.hud.addScore(25);
                }
            }
        }
    }

    /**
     * Check all enemy projectiles against the chef.
     */
    checkEnemyBulletsVsChef() {
        for (const bullet of this.enemyBullets) {
            if (!bullet.active) continue;
            if (!Collision.checkOverlap(bullet, this.chef)) continue;

            bullet.active = false;
            const remaining = this.hud.loseLife();
            if (remaining <= 0) {
                this.triggerGameOver();
            }
        }
    }
}
