// Game state and variables
let gameState = {
    currentPlayer: null,
    playerPosition: 1,
    dataFragments: 0,
    gameActive: false,
    canvas: null,
    ctx: null,
    profile: {
        dataFragments: 0,
        gamesWon: 0,
        gamesPlayed: 0
    }
};

// Questions database
const QUESTIONS = {
    easy: [
        { q: "What is 5 + 3?", options: ["6", "8", "9", "7"], correct: 1 },
        { q: "How many legs does a spider have?", options: ["6", "8", "10", "4"], correct: 1 },
        { q: "What color do you get mixing red and yellow?", options: ["Green", "Orange", "Purple", "Blue"], correct: 1 }
    ],
    medium: [
        { q: "What is 12 × 4?", options: ["44", "48", "52", "46"], correct: 1 },
        { q: "Which planet is closest to the Sun?", options: ["Venus", "Mercury", "Mars", "Earth"], correct: 1 },
        { q: "What does 'LOL' stand for?", options: ["Lots of Love", "Laugh Out Loud", "Live Out Life", "Look Out Loud"], correct: 1 }
    ],
    hard: [
        { q: "What is the square root of 64?", options: ["6", "8", "9", "7"], correct: 1 },
        { q: "Which gas do plants absorb from air?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correct: 2 },
        { q: "What is 25% of 80?", options: ["15", "20", "25", "30"], correct: 1 }
    ]
};

// Store items
const STORE_ITEMS = {
    speedBoost: { name: "Speed Boost", cost: 100, icon: "⚡" },
    extraLife: { name: "Extra Life", cost: 200, icon: "❤️" },
    luckyDice: { name: "Lucky Dice", cost: 150, icon: "🍀" }
};

// Initialize game
function initializeGame() {
    gameState.canvas = document.getElementById('gameCanvas');
    if (gameState.canvas) {
        gameState.ctx = gameState.canvas.getContext('2d');
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    loadProfile();
    updateFragmentDisplays();
}

function resizeCanvas() {
    if (gameState.canvas) {
        const container = document.querySelector('.board-container');
        const rect = container.getBoundingClientRect();
        gameState.canvas.width = Math.min(rect.width - 20, 400);
        gameState.canvas.height = Math.min(rect.height - 20, 300);
        if (gameState.gameActive) drawGameBoard();
    }
}

// Screen management
function hideAllScreens() {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
}

function showMainMenu() {
    hideAllScreens();
    document.getElementById('mainMenu').classList.add('active');
    updateFragmentDisplays();
}

function showCharacterSelect() {
    hideAllScreens();
    document.getElementById('characterSelect').classList.add('active');
}

function showStore() {
    hideAllScreens();
    document.getElementById('store').classList.add('active');
    updateStoreDisplay();
}

function showProfile() {
    hideAllScreens();
    document.getElementById('profile').classList.add('active');
    updateProfileDisplay();
}

// Character selection
function selectCharacter(characterId) {
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-character="${characterId}"]`).classList.add('selected');
    
    setTimeout(() => startGame(characterId), 500);
}

// Start game
function startGame(characterId) {
    gameState.currentPlayer = characterId;
    gameState.playerPosition = 1;
    gameState.dataFragments = 0;
    gameState.gameActive = true;
    
    hideAllScreens();
    document.getElementById('gameBoard').classList.add('active');
    updateGameUI();
    drawGameBoard();
    
    gameState.profile.gamesPlayed++;
    saveProfile();
}

// Draw game board
function drawGameBoard() {
    if (!gameState.ctx) return;
    
    const ctx = gameState.ctx;
    const canvas = gameState.canvas;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw jungle background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#2d5a2d');
    gradient.addColorStop(1, '#1a2f1a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw path tiles
    const tilesPerRow = 6;
    const tileWidth = canvas.width / tilesPerRow;
    const tileHeight = canvas.height / 5;
    
    for (let i = 1; i <= 30; i++) {
        const row = Math.floor((i - 1) / tilesPerRow);
        let col = (i - 1) % tilesPerRow;
        
        if (row % 2 === 1) {
            col = tilesPerRow - 1 - col;
        }
        
        const x = col * tileWidth + 5;
        const y = row * tileHeight + 5;
        const width = tileWidth - 10;
        const height = tileHeight - 10;
        
        // Draw tile
        ctx.fillStyle = i === gameState.playerPosition ? '#ff1493' : '#4a7c4a';
        ctx.fillRect(x, y, width, height);
        ctx.strokeStyle = '#00ff7f';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);
        
        // Tile number
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(i.toString(), x + width/2, y + height/2);
        
        // Special tiles
        if ([5, 10, 15, 20, 25, 29].includes(i)) {
            ctx.fillStyle = '#ff1493';
            ctx.font = '16px Arial';
            ctx.fillText('👮', x + width/2, y + height - 5);
        }
        
        if ([3, 7, 12, 18, 24].includes(i)) {
            ctx.fillStyle = '#00ff7f';
            ctx.font = '12px Arial';
            ctx.fillText('💎', x + width/2, y + height - 5);
        }
    }
    
    // Draw player
    const row = Math.floor((gameState.playerPosition - 1) / tilesPerRow);
    let col = (gameState.playerPosition - 1) % tilesPerRow;
    if (row % 2 === 1) col = tilesPerRow - 1 - col;
    
    const playerX = col * tileWidth + tileWidth/2;
    const playerY = row * tileHeight + tileHeight/2;
    
    ctx.fillStyle = '#2d5a2d';
    ctx.strokeStyle = '#00ff7f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(playerX, playerY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px Arial';
    ctx.fillText(gameState.currentPlayer, playerX, playerY + 3);
}

// Roll dice
function rollDice() {
    if (!gameState.gameActive) return;
    
    const diceResult = Math.floor(Math.random() * 6) + 1;
    document.getElementById('diceResult').textContent = diceResult;
    
    setTimeout(() => movePlayer(diceResult), 500);
}

// Move player
function movePlayer(steps) {
    const newPosition = Math.min(gameState.playerPosition + steps, 30);
    gameState.playerPosition = newPosition;
    
    drawGameBoard();
    updateGameUI();
    
    // Check tile effects
    setTimeout(() => checkTileEffects(newPosition), 500);
    
    if (newPosition >= 30) {
        setTimeout(() => winGame(), 1000);
    }
}

// Check tile effects
function checkTileEffects(position) {
    // Guard tiles
    if ([5, 10, 15, 20, 25, 29].includes(position)) {
        let difficulty = 'easy';
        if ([15, 25].includes(position)) difficulty = 'medium';
        if (position === 29) difficulty = 'hard';
        
        showGuardChallenge(difficulty);
        return;
    }
    
    // Fragment tiles
    if ([3, 7, 12, 18, 24].includes(position)) {
        gameState.dataFragments += 10;
        showNotification('+10 💎 Fragment collected!');
        updateGameUI();
    }
}

// Show guard challenge
function showGuardChallenge(difficulty) {
    const modal = document.getElementById('challengeModal');
    const guardSymbol = document.getElementById('guardType');
    const questionText = document.getElementById('questionText');
    const answerOptions = document.getElementById('answerOptions');
    
    // Set guard symbol based on difficulty
    const symbols = { easy: '●', medium: '▲', hard: '■' };
    guardSymbol.textContent = symbols[difficulty];
    
    // Get random question
    const questions = QUESTIONS[difficulty];
    const question = questions[Math.floor(Math.random() * questions.length)];
    
    // Display question
    questionText.textContent = question.q;
    
    // Create answer buttons
    answerOptions.innerHTML = '';
    question.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.textContent = option;
        btn.onclick = () => answerChallenge(index, question.correct, difficulty);
        answerOptions.appendChild(btn);
    });
    
    // Show modal and start timer
    modal.classList.add('active');
    startChallengeTimer(difficulty);
}

// Start challenge timer
function startChallengeTimer(difficulty) {
    let timeLeft = 10;
    const timerEl = document.getElementById('timer');
    
    const timer = setInterval(() => {
        timerEl.textContent = Math.ceil(timeLeft);
        timeLeft -= 0.1;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            answerChallenge(-1, 0, difficulty); // Time out
        }
    }, 100);
    
    gameState.currentTimer = timer;
}

// Answer challenge
function answerChallenge(selected, correct, difficulty) {
    if (gameState.currentTimer) {
        clearInterval(gameState.currentTimer);
    }
    
    document.getElementById('challengeModal').classList.remove('active');
    
    if (selected === correct) {
        gameState.dataFragments += 20;
        showNotification('✅ Correct! +20 💎');
        updateGameUI();
    } else {
        // Apply penalty based on difficulty
        if (difficulty === 'easy') {
            showNotification('❌ Wrong! No penalty this time.');
        } else if (difficulty === 'medium') {
            const backtrack = Math.floor(Math.random() * 3) + 2;
            gameState.playerPosition = Math.max(1, gameState.playerPosition - backtrack);
            showNotification(`❌ Wrong! Moved back ${backtrack} tiles!`);
            drawGameBoard();
            updateGameUI();
        } else {
            gameOver();
            return;
        }
    }
}

// Win game
function winGame() {
    gameState.gameActive = false;
    gameState.profile.gamesWon++;
    gameState.profile.dataFragments += gameState.dataFragments;
    
    document.getElementById('victoryFragments').textContent = gameState.dataFragments;
    document.getElementById('victoryScreen').classList.add('active');
    
    saveProfile();
}

// Game over
function gameOver() {
    gameState.gameActive = false;
    gameState.profile.dataFragments += Math.floor(gameState.dataFragments / 2);
    
    document.getElementById('finalPosition').textContent = gameState.playerPosition;
    document.getElementById('gameOverScreen').classList.add('active');
    
    saveProfile();
}

// Return to menu
function returnToMenu() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    showMainMenu();
}

// Pause game
function pauseGame() {
    if (confirm('Return to main menu?')) {
        returnToMenu();
    }
}

// Update game UI
function updateGameUI() {
    document.getElementById('playerPosition').textContent = gameState.playerPosition;
    document.getElementById('gameFragments').textContent = gameState.dataFragments;
}

// Update store display
function updateStoreDisplay() {
    const container = document.getElementById('storeItems');
    container.innerHTML = '';
    
    Object.entries(STORE_ITEMS).forEach(([key, item]) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'store-item';
        itemEl.innerHTML = `
            <div style="font-size: 2rem; margin-bottom: 1rem;">${item.icon}</div>
            <h3>${item.name}</h3>
            <div style="color: #ff6b35; font-weight: bold; margin: 0.5rem 0;">💎 ${item.cost}</div>
            <button class="btn-primary" onclick="purchaseItem('${key}')" 
                    ${gameState.profile.dataFragments < item.cost ? 'disabled' : ''}
                    style="padding: 0.5rem 1rem; font-size: 0.9rem;">
                ${gameState.profile.dataFragments >= item.cost ? 'Purchase' : 'Cannot Afford'}
            </button>
        `;
        container.appendChild(itemEl);
    });
}

// Purchase item
function purchaseItem(itemKey) {
    const item = STORE_ITEMS[itemKey];
    if (gameState.profile.dataFragments >= item.cost) {
        gameState.profile.dataFragments -= item.cost;
        showNotification(`✅ Purchased: ${item.name}!`);
        saveProfile();
        updateFragmentDisplays();
        updateStoreDisplay();
    }
}

// Update profile display
function updateProfileDisplay() {
    document.getElementById('gamesWon').textContent = gameState.profile.gamesWon;
    document.getElementById('totalFragments').textContent = gameState.profile.dataFragments;
}

// Update fragment displays
function updateFragmentDisplays() {
    const elements = document.querySelectorAll('#fragmentCount, #totalFragments');
    elements.forEach(el => {
        if (el) el.textContent = gameState.profile.dataFragments;
    });
}

// Profile management
function loadProfile() {
    try {
        const saved = localStorage.getItem('guardsLabyrinthProfile');
        if (saved) {
            gameState.profile = { ...gameState.profile, ...JSON.parse(saved) };
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

function saveProfile() {
    try {
        localStorage.setItem('guardsLabyrinthProfile', JSON.stringify(gameState.profile));
    } catch (error) {
        console.error('Error saving profile:', error);
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ff1493;
        color: white;
        padding: 1rem;
        border-radius: 10px;
        font-weight: bold;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeGame);
} else {
    initializeGame();
}
