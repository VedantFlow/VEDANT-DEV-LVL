// ============================================
// MINI-GAMES SYSTEM
// ============================================

class CodeBreakerGame {
    constructor() {
        this.difficulty = 1;
        this.timeLimit = 30;
        this.attempts = 3;
        this.score = 0;
        this.targetCode = "";
        this.isActive = false;
    }

    start(levelDifficulty = 1) {
        this.difficulty = levelDifficulty;
        this.timeLimit = Math.max(10, 30 - (this.difficulty * 2));
        this.attempts = Math.max(1, 5 - this.difficulty);
        this.isActive = true;
        this.generateCode();
        this.showUI();
        this.startTimer();
    }

    generateCode() {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        this.targetCode = "";
        const length = 4 + this.difficulty;
        for (let i = 0; i < length; i++) {
            this.targetCode += chars.charAt(Math.floor(Math.random() * chars.length));
        }
    }

    showUI() {
        const container = document.getElementById('miniGameContainer');
        container.style.display = 'flex';
        container.innerHTML = `
      <div class="mini-game-overlay">
        <div class="mini-game-box">
          <h2 class="glitch" data-text="BRUTE FORCE ATTACK">BRUTE FORCE ATTACK</h2>
          <p>Decrypt the following sequence:</p>
          <div class="target-code">${this.targetCode.split('').map(c => `<span class="blurred">${c}</span>`).join('')}</div>
          <div class="game-input-area">
            <input type="text" id="codeGuess" placeholder="ENTER CODE..." autofocus autocomplete="off">
            <button id="submitGuess">EXECUTE</button>
          </div>
          <div class="game-stats">
            <div>ATTEMPTS: <span id="gameAttempts">${this.attempts}</span></div>
            <div>TIME: <span id="gameTimer">${this.timeLimit}</span>s</div>
          </div>
        </div>
      </div>
    `;

        document.getElementById('submitGuess').addEventListener('click', () => this.submit());
        document.getElementById('codeGuess').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submit();
        });

        // Auto-focus input
        setTimeout(() => document.getElementById('codeGuess').focus(), 100);
    }

    submit() {
        if (!this.isActive) return;

        const input = document.getElementById('codeGuess');
        const guess = input.value.trim().toUpperCase();
        input.value = "";

        if (guess === this.targetCode) {
            this.success();
        } else {
            this.attempts--;
            document.getElementById('gameAttempts').textContent = this.attempts;

            // Visual feedback
            const box = document.querySelector('.mini-game-box');
            box.classList.add('error-shake');
            setTimeout(() => box.classList.remove('error-shake'), 500);

            if (this.attempts <= 0) {
                this.gameover();
            }
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            if (!this.isActive) {
                clearInterval(this.timerInterval);
                return;
            }

            this.timeLimit--;
            const timerEl = document.getElementById('gameTimer');
            if (timerEl) timerEl.textContent = this.timeLimit;

            if (this.timeLimit <= 0) {
                this.gameover();
            }
        }, 1000);
    }

    success() {
        this.isActive = false;
        clearInterval(this.timerInterval);
        if (window.audioManager) window.audioManager.play('success');

        const box = document.querySelector('.mini-game-box');
        box.innerHTML = `
      <h2 style="color: var(--primary);">ACCESS GRANTED</h2>
      <p>System breached successfully. Reward: ${100 * this.difficulty} XP</p>
      <button class="submit-btn" onclick="document.getElementById('miniGameContainer').style.display='none'">CONTINUE MISSION</button>
    `;

        window.gameState.grantXP(100 * this.difficulty);
    }

    gameover() {
        this.isActive = false;
        clearInterval(this.timerInterval);
        if (window.audioManager) window.audioManager.play('failure');

        const box = document.querySelector('.mini-game-box');
        box.innerHTML = `
      <h2 style="color: var(--danger);">ACCESS DENIED</h2>
      <p>Connection lost. Security protocols engaged.</p>
      <button class="submit-btn" onclick="document.getElementById('miniGameContainer').style.display='none'">RETRY LATER</button>
    `;
    }
}

window.codeBreakerGame = new CodeBreakerGame();

// Styles for mini-game (adding to document)
const style = document.createElement('style');
style.textContent = `
  #miniGameContainer {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    background: rgba(10, 14, 39, 0.95);
    z-index: 2000;
    display: none;
    justify-content: center;
    align-items: center;
  }
  .mini-game-box {
    background: var(--dark);
    border: 2px solid var(--primary);
    padding: 40px;
    text-align: center;
    max-width: 500px;
    width: 90%;
    position: relative;
    box-shadow: 0 0 50px rgba(0, 255, 65, 0.3);
  }
  .target-code {
    font-size: 2rem;
    letter-spacing: 10px;
    margin: 30px 0;
    color: var(--secondary);
    font-family: monospace;
  }
  .blurred {
    filter: blur(2px);
    transition: filter 0.5s ease;
  }
  .mini-game-box:hover .blurred {
    filter: blur(0);
  }
  .game-input-area {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
  }
  .game-input-area input {
    flex: 1;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid var(--primary);
    color: var(--light);
    padding: 10px;
    font-family: 'Orbitron', monospace;
    text-transform: uppercase;
  }
  .game-stats {
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
    color: var(--secondary);
  }
  .error-shake {
    animation: shake 0.5s ease;
  }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-10px); }
    75% { transform: translateX(10px); }
  }
`;
document.head.appendChild(style);
