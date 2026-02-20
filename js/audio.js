// ============================================
// AUDIO MANAGER - ENHANCED FOR ROBUSTNESS
// ============================================

class AudioManager {
    constructor() {
        this.sounds = {};
        this.audioCtx = null;
        this.isMuted = false;
        this.init();
    }

    init() {
        // We'll use a lazy loading approach for audio
        console.log("🔊 Audio System Initializing...");
    }

    // Modern browsers require user interaction before playing audio
    async resume() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            await this.audioCtx.resume();
        }
    }

    play(soundName) {
        if (this.isMuted) return;

        // In a real scenario, we'd have files. 
        // Here we'll log it since we don't have the .mp3 files on disk yet.
        console.log(`🎵 Playing SFX: ${soundName}`);

        // If you want to try playing a real sound if it exists:
        /*
        const audio = new Audio(`sounds/${soundName}.mp3`);
        audio.volume = window.gameState ? window.gameState.state.sfxVolume : 0.7;
        audio.play().catch(() => {}); 
        */
    }

    playMusic(trackName) {
        if (this.isMuted) return;
        console.log(`🎶 Playing Music: ${trackName}`);

        // Implementation for looping background tracks
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }
}

window.audioManager = new AudioManager();
