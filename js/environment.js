// ============================================
// REAL THREE.JS ENVIRONMENT SETUP
// ============================================

class RealEnvironmentSetup {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.composer = null;
        this.clock = new THREE.Clock();

        // Lighting references
        this.lights = [];
        this.particles = null;

        // Canvas for screen
        this.mainScreenCanvas = null;
        this.mainScreenTexture = null;
    }

    async initialize() {
        console.log('🎮 Initializing 3D World...');

        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.setupPostProcessing();
        this.setupParticles();

        // Create the procedural hacking room
        this.createProceduralEnvironment();

        // Handle resize
        window.addEventListener('resize', () => this.onWindowResize());

        // Animation loop
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e27);
        this.scene.fog = new THREE.Fog(0x0a0e27, 5, 25);
    }

    setupCamera() {
        const fov = 75;
        const aspect = window.innerWidth / window.innerHeight;
        const near = 0.1;
        const far = 1000;

        this.camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
        this.camera.position.set(0, 2, 6);
        this.camera.lookAt(0, 1.5, 0);
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

        document.getElementById('canvas-container').appendChild(this.renderer.domElement);
    }

    setupLighting() {
        // Ambient Light
        const ambient = new THREE.AmbientLight(0x00ff41, 0.2);
        this.scene.add(ambient);

        // Main Point Light (Center)
        const mainLight = new THREE.PointLight(0x00ff41, 1, 15);
        mainLight.position.set(0, 4, 0);
        mainLight.castShadow = true;
        this.scene.add(mainLight);
        this.lights.push(mainLight);

        // Secondary Neon Lights
        const neon1 = new THREE.PointLight(0x00ffff, 2, 10);
        neon1.position.set(-4, 3, -2);
        this.scene.add(neon1);
        this.lights.push(neon1);

        const neon2 = new THREE.PointLight(0x8000ff, 2, 10);
        neon2.position.set(4, 3, -2);
        this.scene.add(neon2);
        this.lights.push(neon2);

        // Hemisphere Light
        const hemi = new THREE.HemisphereLight(0x0a1e30, 0x000000, 0.5);
        this.scene.add(hemi);
    }

    setupPostProcessing() {
        const renderScene = new THREE.RenderPass(this.scene, this.camera);

        const bloomPass = new THREE.UnrealBloomPass(
            new THREE.Vector2(window.innerWidth, window.innerHeight),
            1.5, // strength
            0.4, // radius
            0.85 // threshold
        );

        this.composer = new THREE.EffectComposer(this.renderer);
        this.composer.addPass(renderScene);
        this.composer.addPass(bloomPass);
    }

    setupParticles() {
        const count = 2000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 30;
            positions[i * 3 + 1] = (Math.random()) * 15;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

            colors[i * 3] = 0;
            colors[i * 3 + 1] = 1;
            colors[i * 3 + 2] = 0.25;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    createProceduralEnvironment() {
        // Room Walls
        const wallMat = new THREE.MeshStandardMaterial({
            color: 0x0a1020,
            roughness: 0.8,
            metalness: 0.2
        });

        // Floor
        const floorGeo = new THREE.PlaneGeometry(30, 30);
        const floor = new THREE.Mesh(floorGeo, wallMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Desk
        const deskMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.2 });
        const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4, 0.1, 1.5), deskMat);
        deskTop.position.set(0, 1, -2);
        deskTop.castShadow = true;
        deskTop.receiveShadow = true;
        this.scene.add(deskTop);

        // Main Monitor Screen
        this.createMonitor();

        // Decorative Cables
        this.createCables();
    }

    createMonitor() {
        this.mainScreenCanvas = document.createElement('canvas');
        this.mainScreenCanvas.width = 1024;
        this.mainScreenCanvas.height = 512;
        const ctx = this.mainScreenCanvas.getContext('2d');

        this.mainScreenTexture = new THREE.CanvasTexture(this.mainScreenCanvas);

        const monitorMat = new THREE.MeshStandardMaterial({
            map: this.mainScreenTexture,
            emissive: 0x00ff41,
            emissiveIntensity: 0.5,
            emissiveMap: this.mainScreenTexture
        });

        const screenGeo = new THREE.PlaneGeometry(2.5, 1.2);
        const screen = new THREE.Mesh(screenGeo, monitorMat);
        screen.position.set(0, 1.8, -2.5);
        this.scene.add(screen);

        // Frame
        const frameGeo = new THREE.BoxGeometry(2.7, 1.4, 0.1);
        const frame = new THREE.Mesh(frameGeo, new THREE.MeshStandardMaterial({ color: 0x000000 }));
        frame.position.set(0, 1.8, -2.56);
        this.scene.add(frame);
    }

    createCables() {
        // Procedural cables along walls
        for (let i = 0; i < 5; i++) {
            const points = [];
            for (let j = 0; j < 10; j++) {
                points.push(new THREE.Vector3((i - 2) * 2, j * 0.5, -5));
            }
            const curve = new THREE.CatmullRomCurve3(points);
            const geo = new THREE.TubeGeometry(curve, 20, 0.05, 8, false);
            const mat = new THREE.MeshStandardMaterial({ color: 0x000000 });
            const cable = new THREE.Mesh(geo, mat);
            this.scene.add(cable);
        }
    }

    updateMonitorContent(time) {
        if (!this.mainScreenCanvas) return;
        const ctx = this.mainScreenCanvas.getContext('2d');
        const w = this.mainScreenCanvas.width;
        const h = this.mainScreenCanvas.height;

        ctx.fillStyle = '#050a1e';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#00ff41';
        ctx.lineWidth = 2;

        // Random Matrix-like lines
        ctx.font = '20px monospace';
        ctx.fillStyle = 'rgba(0, 255, 65, 0.8)';
        for (let i = 0; i < 10; i++) {
            const txt = Math.random().toString(16).substring(2, 12);
            ctx.fillText(txt, 50, (time * 100 + i * 40) % h);
        }

        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 100 + Math.sin(time * 2) * 20, 0, Math.PI * 2);
        ctx.stroke();

        this.mainScreenTexture.needsUpdate = true;
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        const elapsed = this.clock.getElapsedTime();

        // Animate monitor
        this.updateMonitorContent(elapsed);

        // Animate particles
        if (this.particles) {
            this.particles.rotation.y = elapsed * 0.05;
            this.particles.position.y = Math.sin(elapsed * 0.5) * 0.5;
        }

        // Oscillate lights
        this.lights.forEach((light, idx) => {
            light.intensity = 1.0 + Math.sin(elapsed * 2 + idx) * 0.5;
        });

        this.composer.render();
        requestAnimationFrame(() => this.animate());
    }

    // Method to be called by scroll system
    moveCamera(x, y, z, lookX, lookY, lookZ, alpha = 0.4) {
        const targetPos = new THREE.Vector3(x, y, z);
        const targetLook = new THREE.Vector3(lookX, lookY, lookZ);

        // Lerp position
        this.camera.position.lerp(targetPos, alpha);

        // Smoothly interpolate lookAt
        if (!this.currentLookTarget) {
            this.currentLookTarget = new THREE.Vector3().copy(targetLook);
        }

        this.currentLookTarget.lerp(targetLook, alpha);
        this.camera.lookAt(this.currentLookTarget);
    }
}

window.environment = new RealEnvironmentSetup();
document.addEventListener('DOMContentLoaded', () => {
    // Environment will be initialized by main.js
});
