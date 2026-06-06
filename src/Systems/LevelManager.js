/**
 * LevelManager.js — Level progression, wave counts, spawn rates, and enemy pools
 *
 * Each level is a wave of enemies. When all enemies in the wave are cleared,
 * the boss spawns. Defeating the boss advances to the next level.
 *
 * Wave sizes:   Level 1 = 10, Level 2 = 15, Level 3 = 20
 * Spawn intervals: Level 1 = 3.0s, Level 2 = 2.5s, Level 3 = 2.0s
 *
 * Enemy pools per level (progressive introduction):
 *   Level 1: Karen → Boss: Influencer
 *   Level 2: Karen + Kid → Boss: Health Inspector
 *   Level 3: Karen + Kid + Businessman → Boss: Gordon Ramsay
 */
class LevelManager {
    /**
     * @param {Phaser.Scene} scene - The game scene
     */
    constructor(scene) {
        this.scene = scene;
        this.currentLevel = 1;
        this.bossActive = false;
        this.bossDefeated = false;

        // Wave tracking
        this.enemiesSpawned = 0;
        this.enemiesCleared = 0; // defeated or escaped
        this.waveSize = 10;
        this.spawnInterval = 1700; // ms between spawns
        this.spawnTimer = null;

        // Speed settings per level
        this.updateLevelSpeeds();
    }

    /**
     * Update speed values and wave settings based on current level.
     * Called on construction and after each level transition.
     */
    updateLevelSpeeds() {
        this.customerSpeed = 60 + 15 * (this.currentLevel - 1);
        this.playerSpeed = 300 + 100 * (this.currentLevel - 1);

        // Wave size and spawn interval per level
        switch (this.currentLevel) {
            case 1:
                this.waveSize = 10;
                this.spawnInterval = 2000;
                break;
            case 2:
                this.waveSize = 15;
                this.spawnInterval = 1500;
                break;
            case 3:
                this.waveSize = 20;
                this.spawnInterval = 1250;
                break;
            default:
                this.waveSize = 10;
                this.spawnInterval = 2000;
        }
    }

    /**
     * Reset wave tracking for the current level.
     */
    resetWave() {
        this.enemiesSpawned = 0;
        this.enemiesCleared = 0;
    }

    /**
     * Check if all enemies for this wave have been spawned.
     * @returns {boolean}
     */
    isWaveSpawningComplete() {
        return this.enemiesSpawned >= this.waveSize;
    }

    /**
     * Check if the wave is fully cleared (all spawned enemies defeated or escaped).
     * @returns {boolean}
     */
    isWaveCleared() {
        return this.isWaveSpawningComplete() && this.enemiesCleared >= this.waveSize;
    }

    /**
     * Record that one enemy has been spawned.
     */
    recordSpawn() {
        this.enemiesSpawned++;
    }

    /**
     * Record that one enemy has been cleared (defeated or escaped).
     */
    recordCleared() {
        this.enemiesCleared++;
    }

    /**
     * Get the enemy types available in the current level.
     * @returns {string[]}
     */
    getEnemyPool() {
        if (this.currentLevel === 1) {
            return ["karen"];
        } else if (this.currentLevel === 2) {
            return ["karen", "kid"];
        } else {
            return ["karen", "kid", "businessman"];
        }
    }

    /**
     * Pick a random enemy type from the current level's pool.
     * @returns {string}
     */
    getRandomEnemyType() {
        const pool = this.getEnemyPool();
        return pool[Math.floor(Math.random() * pool.length)];
    }

    /**
     * Get the order length for a given enemy type at the current level.
     * @param {string} enemyType
     * @returns {number}
     */
    getOrderLength(enemyType) {
        if (enemyType === "kid") {
            return 1;
        }
        if (enemyType === "karen") {
            if (this.currentLevel === 1) return 1;
            if (this.currentLevel === 2) return Phaser.Math.Between(1, 2);
            return 2;
        }
        if (enemyType === "businessman") {
            return this.currentLevel;
        }
        return 1;
    }

    /**
     * Mark that a boss has been spawned for this level.
     */
    activateBoss() {
        this.bossActive = true;
    }

    /**
     * Handle boss defeat. Transitions to the next level or triggers game win.
     * @returns {string} "next_level" or "game_won"
     */
    onBossDefeated() {
        this.bossActive = false;
        this.bossDefeated = true;

        if (this.currentLevel >= 3) {
            return "game_won";
        }

        this.currentLevel++;
        this.updateLevelSpeeds();
        this.bossDefeated = false;
        this.resetWave();

        return "next_level";
    }

    /**
     * Get the boss type for the current level.
     * @returns {string}
     */
    getBossType() {
        switch (this.currentLevel) {
            case 1: return "influencer";
            case 2: return "healthInspector";
            case 3: return "gordonRamsay";
            default: return "influencer";
        }
    }

    /**
     * Get the boss order length for the current level's boss.
     * @returns {number}
     */
    getBossOrderLength() {
        switch (this.currentLevel) {
            case 1: return 6;  // Influencer
            case 2: return 8;  // Health Inspector
            case 3: return 10; // Gordon Ramsay
            default: return 6;
        }
    }
}
