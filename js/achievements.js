// ============================================
// ACHIEVEMENTS DATABASE
// ============================================

window.ACHIEVEMENTS = {
    first_contact: {
        id: 'first_contact',
        name: 'First Contact',
        description: 'Establish initial system connection.',
        icon: '🎮',
        xpReward: 100,
        rarity: 'common',
        condition: () => window.gameState.state.completedLevels.includes(1)
    },
    network_infiltrator: {
        id: 'network_infiltrator',
        name: 'Network Infiltrator',
        description: 'Extract personal profile data.',
        icon: '🌐',
        xpReward: 200,
        rarity: 'uncommon',
        condition: () => window.gameState.state.completedLevels.includes(2)
    },
    skill_master: {
        id: 'skill_master',
        name: 'Skill Master',
        description: 'Analyze the complete skill tree.',
        icon: '⚡',
        xpReward: 300,
        rarity: 'rare',
        condition: () => window.gameState.state.completedLevels.includes(3)
    },
    experience_veteran: {
        id: 'experience_veteran',
        name: 'Experience Veteran',
        description: 'Review the professional mission logs.',
        icon: '📜',
        xpReward: 400,
        rarity: 'rare',
        condition: () => window.gameState.state.completedLevels.includes(4)
    },
    treasure_hunter: {
        id: 'treasure_hunter',
        name: 'Treasure Hunter',
        description: 'Open the project exploit vault.',
        icon: '💰',
        xpReward: 500,
        rarity: 'epic',
        condition: () => window.gameState.state.completedLevels.includes(5)
    },
    clearance_granted: {
        id: 'clearance_granted',
        name: 'Clearance Granted',
        description: 'Verify educational credentials.',
        icon: '🎓',
        xpReward: 600,
        rarity: 'epic',
        condition: () => window.gameState.state.completedLevels.includes(6)
    },
    the_negotiator: {
        id: 'the_negotiator',
        name: 'The Negotiator',
        description: 'Initiate contact protocol.',
        icon: '🤝',
        xpReward: 1000,
        rarity: 'legendary',
        condition: () => window.gameState.state.completedLevels.includes(7)
    }
};

function checkAchievements() {
    if (!window.gameState) return;

    Object.values(window.ACHIEVEMENTS).forEach(achievement => {
        if (!window.gameState.state.unlockedAchievements.includes(achievement.id)) {
            if (achievement.condition()) {
                window.gameState.unlockAchievement(achievement.id);
            }
        }
    });
}

// Export check function
window.checkAchievements = checkAchievements;
