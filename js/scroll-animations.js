// ============================================
// ADVANCED SCROLL ANIMATION SYSTEM
// ============================================

class ScrollAnimationSystem {
    constructor() {
        this.lenis = null;
        this.sections = [];
        this.currentSectionIndex = 0;
        this.isLoadingActive = true;

        // Camera data per section
        this.cameraPoints = [
            { pos: [0, 2, 6], look: [0, 1.5, 0] },     // Level 1: System Access
            { pos: [3, 2.5, 4], look: [0, 1.5, -2] },  // Level 2: Network Infiltration
            { pos: [-4, 3, 3], look: [0, 1.8, -2.5] }, // Level 3: Firewall Breach
            { pos: [2, 1.5, 5], look: [0, 1.5, 0] },   // Level 4: Mission Objectives
            { pos: [0, 4, 8], look: [0, 1, -2] },      // Level 5: Exploit Vault
            { pos: [-3, 2, 5], look: [0, 1.5, 0] },    // Level 6: Security Clearance
            { pos: [0, 1.8, 4], look: [0, 1.5, 0] }    // Level 7: Final Protocol
        ];

        this.init();
    }

    init() {
        console.log("📜 Initializing Scroll System...");
        try {
            // Initialize Lenis
            this.lenis = new Lenis({
                duration: 0.6, // Faster response
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                orientation: 'vertical',
                gestureOrientation: 'vertical',
                smoothWheel: true,
                wheelMultiplier: 1.2,
                touchMultiplier: 2,
                infinite: false,
            });

            // Connect Lenis to ScrollTrigger
            this.lenis.on('scroll', ScrollTrigger.update);

            // GSAP Ticker for Lenis
            gsap.ticker.add((time) => {
                this.lenis.raf(time * 1000);
            });

            // Disable lag smoothing for GSAP
            gsap.ticker.lagSmoothing(0);

            this.setupGSAPScrollTriggers();
            console.log("✅ Scroll System Ready.");
        } catch (error) {
            console.error("❌ Scroll System Error:", error);
        }
    }

    setupGSAPScrollTriggers() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            console.error("❌ GSAP or ScrollTrigger not found!");
            return;
        }

        gsap.registerPlugin(ScrollTrigger);

        const sections = gsap.utils.toArray('.level');

        // Section activation triggers
        sections.forEach((section, idx) => {
            ScrollTrigger.create({
                trigger: section,
                start: 'top center',
                end: 'bottom center',
                onEnter: () => this.onSectionEnter(idx),
                onEnterBack: () => this.onSectionEnter(idx)
            });

            // Content animations
            const content = section.querySelector('.level-content');
            if (content) {
                gsap.fromTo(content,
                    { opacity: 0, y: 50, scale: 0.98 },
                    {
                        opacity: 1, y: 0, scale: 1,
                        scrollTrigger: {
                            trigger: section,
                            start: 'top 85%',
                            end: 'top 15%',
                            scrub: 0.1 // Fast catch-up
                        }
                    }
                );
            }
        });

        // Camera path trigger - Instant scrub (0.05) for zero perceived delay
        ScrollTrigger.create({
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.05,
            onUpdate: (self) => {
                this.updateCameraPath(self.progress);
            }
        });

        // Initial refresh
        ScrollTrigger.refresh();
    }

    onSectionEnter(index) {
        this.currentSectionIndex = index;

        // Mark previous levels as completed in game state
        for (let i = 1; i <= index + 1; i++) {
            if (window.gameState) {
                window.gameState.completeLevel(i);
                window.checkAchievements();
                this.updateHUDQuest(i);
            }
        }
    }

    updateHUDQuest(level) {
        const questTitle = document.getElementById('questTitle');
        const objectives = document.getElementById('questObjectives');
        if (!questTitle || !objectives) return;

        const missions = [
            "MISSION: SYSTEM ACCESS",
            "MISSION: NETWORK INFILTRATION",
            "MISSION: FIREWALL BREACH",
            "MISSION: MISSION OBJECTIVES",
            "MISSION: EXPLOIT VAULT",
            "MISSION: SECURITY CLEARANCE",
            "MISSION: FINAL PROTOCOL"
        ];

        questTitle.textContent = missions[level - 1] || missions[0];

        // Update objectives randomly for flavor
        const flavorObjectives = [
            ["Establish secure connection", "Verify identity"],
            ["Extract profile data", "Bypass detection"],
            ["Analyze skill tree", "Calibrate abilities"],
            ["Review mission logs", "Synchronize timeline"],
            ["Inventory loot", "Decrypt blueprints"],
            ["Verify academic credits", "Authorize credentials"],
            ["Initiate contact", "Finalize transmission"]
        ];

        const curentFlavor = flavorObjectives[level - 1] || flavorObjectives[0];
        objectives.innerHTML = curentFlavor.map((obj, i) =>
            `<li class="objective ${i === 0 ? 'active' : ''}">${obj}</li>`
        ).join('');
    }

    updateCameraPath(progress) {
        if (!window.environment) return;

        // Total number of segments
        const numSegments = this.cameraPoints.length - 1;
        const segmentProgress = progress * numSegments;
        const index = Math.min(Math.floor(segmentProgress), numSegments - 1);
        const alpha = segmentProgress - index;

        const start = this.cameraPoints[index];
        const end = this.cameraPoints[index + 1];

        // Interpolate position
        const posX = gsap.utils.interpolate(start.pos[0], end.pos[0], alpha);
        const posY = gsap.utils.interpolate(start.pos[1], end.pos[1], alpha);
        const posZ = gsap.utils.interpolate(start.pos[2], end.pos[2], alpha);

        // Interpolate lookAt
        const lookX = gsap.utils.interpolate(start.look[0], end.look[0], alpha);
        const lookY = gsap.utils.interpolate(start.look[1], end.look[1], alpha);
        const lookZ = gsap.utils.interpolate(start.look[2], end.look[2], alpha);

        window.environment.moveCamera(posX, posY, posZ, lookX, lookY, lookZ, 0.4);
    }
}

window.scrollSystem = new ScrollAnimationSystem();
