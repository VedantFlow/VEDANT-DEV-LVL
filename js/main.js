// ============================================
// MAIN GAME ENGINE ENTRY POINT
// ============================================

class GameEngine {
    constructor() {
        this.isLoading = true;
    }

    async init() {
        console.log("🚀 System Booting...");

        // 1. Initialize 3D Environment
        if (window.environment) {
            await window.environment.initialize();
            console.log("🌐 3D Environment Initialized");
        } else {
            console.error("❌ 3D Environment missing!");
        }

        // 2. Populate Portfolio Data
        if (window.portfolioData) {
            this.populateAllContent();
            console.log("📂 Data Injected");
        } else {
            console.error("❌ Portfolio data not found!");
        }

        // 3. Setup HUD Updates
        this.startHUDUpdates();

        // 4. Handle Form Submissions
        this.setupContactForm();

        // 5. Finalize Loading
        this.finishLoading();

        // Refresh ScrollTrigger to ensure all heights are calculated correctly
        setTimeout(() => {
            if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        }, 1000);
    }

    populateAllContent() {
        const data = window.portfolioData;
        if (!data) return;

        // Name and Summary
        document.getElementById('playerName').textContent = data.name.toUpperCase();
        document.getElementById('playerSummary').textContent = data.summary;
        document.getElementById('playerFullSummary').innerHTML = `
            <p style="border-left: 2px solid var(--primary); padding-left: 15px; font-style: italic;">
               ${data.summary}
            </p>
            <p style="margin-top: 15px;">Target Location: Dhaka, Bangladesh</p>
            <p>Class: AI Security Specialist</p>
        `;

        // Skills
        const skillTree = document.getElementById('skillTree');
        if (skillTree) {
            data.skills.forEach(skill => {
                const card = document.createElement('div');
                card.className = 'skill-card';
                card.innerHTML = `
                    <div class="skill-name">
                        <span>${skill.name}</span>
                        <span>${skill.level}%</span>
                    </div>
                    <div class="skill-bar">
                        <div class="skill-progress" style="width: ${skill.level}%"></div>
                    </div>
                `;
                skillTree.appendChild(card);
            });
        }

        // Experience (Timeline)
        const timeline = document.getElementById('timeline');
        if (timeline) {
            data.experience.forEach(exp => {
                const item = document.createElement('div');
                item.className = 'timeline-item';
                item.innerHTML = `
                    <div class="timeline-marker"></div>
                    <div class="job-title">${exp.title}</div>
                    <div class="company">${exp.company}</div>
                    <div class="period">${exp.period}</div>
                    <p style="font-size: 0.85rem; line-height: 1.4; color: rgba(255,255,255,0.7);">${exp.description}</p>
                `;
                timeline.appendChild(item);
            });
        }

        // Projects (Vault)
        const vault = document.getElementById('projectVault');
        if (vault) {
            data.projects.forEach(project => {
                const card = document.createElement('div');
                card.className = 'project-card';
                card.innerHTML = `
                    <div class="project-name">${project.name.toUpperCase()}</div>
                    <p style="font-size: 0.8rem; margin-bottom: 15px;">${project.description}</p>
                    <div class="tech-tags">
                        ${project.technologies.map(t => `<span class="tech-tag">${t}</span>`).join('')}
                    </div>
                    <div style="margin-top: 15px; display: flex; gap: 15px;">
                        <a href="${project.github}" style="color: var(--secondary); font-size: 0.7rem; text-decoration: none;">[ GITHUB ]</a>
                        <a href="${project.live}" style="color: var(--secondary); font-size: 0.7rem; text-decoration: none;">[ DEPLOYED ]</a>
                    </div>
                `;
                // Add click listener for mini-game on project click
                card.addEventListener('click', () => {
                    if (window.codeBreakerGame) window.codeBreakerGame.start(2);
                });
                vault.appendChild(card);
            });
        }

        // Education
        const credentials = document.getElementById('credentials');
        if (credentials) {
            data.education.forEach(edu => {
                const div = document.createElement('div');
                div.style.marginBottom = '20px';
                div.innerHTML = `
                    <div style="color: var(--primary); font-weight: bold;">${edu.degree}</div>
                    <div style="color: var(--secondary); font-size: 0.9rem;">${edu.school}</div>
                    <div style="font-size: 0.8rem; opacity: 0.5;">DATE: ${edu.year}</div>
                `;
                credentials.appendChild(div);
            });
        }
    }

    startHUDUpdates() {
        setInterval(() => {
            if (!window.gameState) return;

            const state = window.gameState.state;

            // Stats updates
            document.getElementById('playerLevel').textContent = `LVL ${state.playerLevel}`;

            // Calculate XP percentage for current level
            const xpThresholds = [0, 100, 300, 600, 1000, 1500, 2100, 3000];
            const currentMin = xpThresholds[state.playerLevel - 1] || 0;
            const currentMax = xpThresholds[state.playerLevel] || 3000;
            const progress = ((state.playerXP - currentMin) / (currentMax - currentMin)) * 100;

            document.getElementById('xpFill').style.width = `${progress}%`;
            document.getElementById('healthFill').style.width = `${state.playerHealth}%`;
        }, 100);
    }

    setupContactForm() {
        const form = document.getElementById('hackerContactForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                if (window.audioManager) window.audioManager.play('success');
                if (window.gameState) {
                    window.gameState.showNotification("TRANSMISSION SENT", "The message has been encrypted and dispatched.");
                    window.gameState.grantXP(500);
                }
                form.reset();
            });
        }
    }

    finishLoading() {
        const loader = document.getElementById('loader');
        const fill = document.getElementById('loaderFill');

        // Simulate loading time
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);

                gsap.to(loader, {
                    opacity: 0,
                    duration: 1,
                    delay: 0.5,
                    onComplete: () => {
                        loader.style.display = 'none';
                        this.isLoading = false;
                        if (window.scrollSystem) {
                            window.scrollSystem.isLoadingActive = false;
                        }
                        if (window.audioManager) {
                            window.audioManager.resume();
                            window.audioManager.playMusic('ambient_hacking');
                        }
                    }
                });
            }
            fill.style.width = progress + '%';
        }, 200);
    }
}

// Global engine instance
window.gameEngine = new GameEngine();

document.addEventListener('DOMContentLoaded', () => {
    window.gameEngine.init();
});
