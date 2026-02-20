// ============================================
// COMPLETE GAME STATE MANAGER
// ============================================

class GameStateManager {
    constructor() {
        this.state = {
            // Player info
            playerName: 'DEV_HACKER',
            playerLevel: 1,
            playerXP: 0,
            playerHealth: 100,
            playerMana: 100,

            // Game progress
            currentLevel: 1,
            completedLevels: [],
            unlockedAchievements: [],
            inventory: [],

            // Statistics
            totalPlayTime: 0,
            totalDamageDealt: 0,
            totalXPEarned: 0,

            // Game settings
            soundEnabled: true,
            musicVolume: 0.5,
            sfxVolume: 0.7,
            difficulty: 'expert'
        };

        this.loadGame();
        this.startXPInterval();
    }

    // Passive XP gain while browsing
    startXPInterval() {
        setInterval(() => {
            this.grantXP(1);
        }, 10000);
    }

    // Grant XP
    grantXP(amount) {
        this.state.playerXP += amount;
        this.state.totalXPEarned += amount;
        this.updateLevel();
        this.notifyXPGain(amount);
    }

    // Update level
    updateLevel() {
        const xpThresholds = [0, 100, 300, 600, 1000, 1500, 2100, 3000];
        const newLevel = xpThresholds.findIndex(xp => this.state.playerXP < xp);

        const finalLevel = newLevel === -1 ? xpThresholds.length : newLevel;

        if (finalLevel > this.state.playerLevel) {
            this.state.playerLevel = finalLevel;
            this.onLevelUp();
        }
    }

    onLevelUp() {
        console.log(`🎉 LEVEL UP! Level ${this.state.playerLevel}`);
        if (window.audioManager) window.audioManager.play('level_up');
        this.showNotification(`LEVEL UP: ${this.state.playerLevel}!`, 'SYSTEM ENHANCED');
    }

    // Complete level
    completeLevel(levelNumber) {
        if (!this.state.completedLevels.includes(levelNumber)) {
            this.state.completedLevels.push(levelNumber);
            const xpRewards = [100, 200, 300, 400, 500, 600, 1000];
            this.grantXP(xpRewards[levelNumber - 1] || 100);
            this.saveGame();
        }
    }

    // Unlock achievement
    unlockAchievement(achievementId) {
        if (!this.state.unlockedAchievements.includes(achievementId)) {
            this.state.unlockedAchievements.push(achievementId);
            const achievement = window.ACHIEVEMENTS ? window.ACHIEVEMENTS[achievementId] : { name: achievementId, xpReward: 50 };

            this.grantXP(achievement.xpReward || 50);
            if (window.audioManager) window.audioManager.play('achievement_unlock');
            this.showNotification(`ACHIEVEMENT UNLOCKED: ${achievement.name}`, 'REWARD: ' + achievement.xpReward + ' XP');
        }
    }

    // Save game
    saveGame() {
        localStorage.setItem('hackingPortfolioState', JSON.stringify(this.state));
    }

    // Load game
    loadGame() {
        const saved = localStorage.getItem('hackingPortfolioState');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Merge with default state to handle schema updates
            this.state = { ...this.state, ...parsed };
        }
    }

    // Notifications
    notifyXPGain(amount) {
        // Only show big XP gains or debounced small ones
        if (amount >= 10) {
            const notif = document.createElement('div');
            notif.className = 'xp-notif-floating';
            notif.innerHTML = `+${amount} XP`;
            document.body.appendChild(notif);

            gsap.to(notif, {
                y: -100,
                opacity: 0,
                duration: 2,
                onComplete: () => notif.remove()
            });
        }
    }

    showNotification(title, message) {
        const container = document.getElementById('notificationCenter');
        if (!container) return;

        const notif = document.createElement('div');
        notif.className = 'notification';
        notif.innerHTML = `
      <div style="font-weight: bold; color: var(--primary);">${title}</div>
      <div style="font-size: 0.8rem; opacity: 0.8;">${message}</div>
    `;
        container.appendChild(notif);

        setTimeout(() => {
            gsap.to(notif, {
                x: '110%',
                duration: 0.5,
                onComplete: () => notif.remove()
            });
        }, 5000);
    }
}

window.gameState = new GameStateManager();
