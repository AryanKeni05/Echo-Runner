
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HTML ELEMENTS
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const overlayButton = document.getElementById("overlayButton");

const levelDisplay = document.getElementById("levelDisplay");
const energyDisplay = document.getElementById("energyDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const timerDisplay = document.getElementById("timerDisplay");

// GAME SETTINGS
const player = {
    x: 50,
    y: 50,
    size: 25,
    speed: 4,
    color: "#00f5ff"
};

const levels = [
    {
        name: "THE AWAKENING",
        time: 90,

        walls: [
            [150, 80, 20, 300],
            [300, 0, 20, 180],
            [300, 260, 20, 240],
            [450, 80, 20, 340],
            [600, 0, 20, 180],
            [600, 260, 20, 240]
        ],

        crystals: [
            [220, 50],
            [370, 220],
            [520, 50],
            [680, 220],
            [700, 400]
        ],

        exit: [750, 450],

        enemies: [
            [700, 50]
        ]
    },

    {
        name: "THE LABYRINTH",
        time: 100,

        walls: [
            [120, 0, 20, 300],
            [120, 380, 20, 120],
            [260, 100, 20, 300],
            [400, 0, 20, 200],
            [400, 280, 20, 220],
            [540, 100, 20, 300],
            [680, 0, 20, 200],
            [680, 280, 20, 220]
        ],

        crystals: [
            [190, 50],
            [330, 450],
            [470, 50],
            [610, 450],
            [740, 230],
            [330, 230]
        ],

        exit: [750, 450],

        enemies: [
            [720, 50],
            [720, 400]
        ]
    },

    {
        name: "THE LOOP",
        time: 110,

        walls: [
            [100, 100, 20, 300],
            [220, 0, 20, 300],
            [340, 200, 20, 300],
            [460, 0, 20, 300],
            [580, 200, 20, 300],
            [700, 0, 20, 300],
            [220, 360, 100, 20],
            [460, 360, 100, 20]
        ],

        crystals: [
            [160, 50],
            [280, 330],
            [400, 100],
            [520, 430],
            [640, 100],
            [740, 350],
            [400, 450]
        ],

        exit: [750, 450],

        enemies: [
            [700, 50],
            [700, 400],
            [400, 50]
        ]
    }
];

// GAME VARIABLES
let currentLevel = 0;
let score = 0;
let totalScore = 0;
let lives = 3;
let timeLeft = 90;

let gameState = "menu";

let walls = [];
let crystals = [];
let enemies = [];
let exit = {};

let keys = {};

let lastTimerUpdate = 0;
let lastDamageTime = 0;

// COLLISION DETECTION
function isColliding(a, b) {

    return (
        a.x < b.x + b.width &&
        a.x + a.size > b.x &&
        a.y < b.y + b.height &&
        a.y + a.size > b.y
    );
}

// LOAD LEVEL
function loadLevel(index) {

    currentLevel = index;

    const level = levels[currentLevel];

    score = 0;
    lives = 3;
    timeLeft = level.time;

    player.x = 50;
    player.y = 50;

    walls = level.walls.map(wall => ({
        x: wall[0],
        y: wall[1],
        width: wall[2],
        height: wall[3]
    }));

    crystals = level.crystals.map(crystal => ({
        x: crystal[0],
        y: crystal[1],
        collected: false
    }));

    exit = {
        x: level.exit[0],
        y: level.exit[1],
        size: 35
    };

    enemies = level.enemies.map(enemy => ({
        x: enemy[0],
        y: enemy[1],
        size: 22,
        speed: 1.15 + currentLevel * 0.25,
        spawnX: enemy[0],
        spawnY: enemy[1]
    }));

    lastTimerUpdate = Date.now();
    lastDamageTime = 0;

    keys = {};

    gameState = "playing";

    hideOverlay();
}

// OVERLAY CONTROLS
function showOverlay(title, message, buttonText) {

    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    overlayButton.textContent = buttonText;

    overlay.classList.remove("hidden");
}

function hideOverlay() {
    overlay.classList.add("hidden");
}

// START GAME
function startGame() {

    totalScore = 0;
    loadLevel(0);
}

// BUTTON ACTION
overlayButton.addEventListener("click", () => {

    if (gameState === "menu") {
        startGame();
    }

    else if (gameState === "paused") {
        gameState = "playing";
        lastTimerUpdate = Date.now();
        hideOverlay();
    }

    else if (gameState === "won") {

        if (currentLevel < levels.length - 1) {
            loadLevel(currentLevel + 1);
        }
    }

    else if (gameState === "completed") {
        startGame();
    }

    else if (gameState === "gameover") {
        loadLevel(currentLevel);
    }
});

// KEYBOARD CONTROLS
document.addEventListener("keydown", e => {

    const key = e.key.toLowerCase();

    if (key.startsWith("arrow")) {
        e.preventDefault();
    }

    keys[key] = true;

    if (key === "p") {

        if (gameState === "playing") {

            gameState = "paused";

            showOverlay(
                "PAUSED",
                "Take a break, runner.",
                "RESUME"
            );
        }

        else if (gameState === "paused") {

            gameState = "playing";
            lastTimerUpdate = Date.now();

            hideOverlay();
        }
    }

    if (key === "r" &&
        ["playing", "paused", "gameover", "won"].includes(gameState)) {

        loadLevel(currentLevel);
    }

    if (key === "enter") {

        if (gameState === "menu") {
            startGame();
        }

        else if (gameState === "won") {

            if (currentLevel < levels.length - 1) {
                loadLevel(currentLevel + 1);
            }
        }

        else if (gameState === "completed") {
            startGame();
        }
    }
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

// PLAYER MOVEMENT
function movePlayer() {

    let dx = 0;
    let dy = 0;

    if (keys["w"] || keys["arrowup"]) dy--;
    if (keys["s"] || keys["arrowdown"]) dy++;
    if (keys["a"] || keys["arrowleft"]) dx--;
    if (keys["d"] || keys["arrowright"]) dx++;

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
    }

    dx *= player.speed;
    dy *= player.speed;

    // Horizontal movement
    const oldX = player.x;

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.size, player.x + dx)
    );

    for (const wall of walls) {

        if (isColliding(player, wall)) {
            player.x = oldX;
            break;
        }
    }

    // Vertical movement
    const oldY = player.y;

    player.y = Math.max(
        0,
        Math.min(canvas.height - player.size, player.y + dy)
    );

    for (const wall of walls) {

        if (isColliding(player, wall)) {
            player.y = oldY;
            break;
        }
    }
}

// COLLECT CRYSTALS
function collectCrystals() {

    crystals.forEach(crystal => {

        if (crystal.collected) return;

        const dx =
            player.x + player.size / 2 - crystal.x;

        const dy =
            player.y + player.size / 2 - crystal.y;

        if (Math.hypot(dx, dy) < 23) {

            crystal.collected = true;

            score++;
            totalScore++;
        }
    });
}

// ENEMY COLLISION
function enemyTouchesPlayer(enemy) {

    const dx =
        player.x + player.size / 2 - enemy.x;

    const dy =
        player.y + player.size / 2 - enemy.y;

    return Math.hypot(dx, dy) < 22;
}

// ENEMY AI
function moveEnemies() {

    enemies.forEach(enemy => {

        const dx =
            player.x + player.size / 2 - enemy.x;

        const dy =
            player.y + player.size / 2 - enemy.y;

        const distance = Math.hypot(dx, dy);

        if (distance < 1) return;

        const moveX = dx / distance * enemy.speed;
        const moveY = dy / distance * enemy.speed;

        // Try horizontal movement
        const oldX = enemy.x;

        enemy.x += moveX;

        let blockedX = false;

        for (const wall of walls) {

            if (isColliding(enemy, wall)) {
                enemy.x = oldX;
                blockedX = true;
                break;
            }
        }

        // Try vertical movement
        const oldY = enemy.y;

        enemy.y += moveY;

        let blockedY = false;

        for (const wall of walls) {

            if (isColliding(enemy, wall)) {
                enemy.y = oldY;
                blockedY = true;
                break;
            }
        }

        // Try alternative direction if blocked
        if (blockedX && blockedY) {

            const alternateX = oldX + moveX;
            const alternateY = oldY;

            enemy.x = alternateX;

            for (const wall of walls) {

                if (isColliding(enemy, wall)) {
                    enemy.x = oldX;
                    break;
                }
            }

            enemy.y = alternateY;
        }

        // Check player collision
        if (enemyTouchesPlayer(enemy)) {
            takeDamage();
        }
    });
}

// PLAYER DAMAGE
function takeDamage() {

    const now = Date.now();

    // Prevent multiple hits in quick succession
    if (now - lastDamageTime < 1200) return;

    lastDamageTime = now;

    lives--;

    player.x = 50;
    player.y = 50;

    // Reset enemies
    enemies.forEach(enemy => {
        enemy.x = enemy.spawnX;
        enemy.y = enemy.spawnY;
    });

    keys = {};

    if (lives <= 0) {
        endGame();
    }
}

// TIMER
function updateTimer() {

    const now = Date.now();

    if (now - lastTimerUpdate >= 1000) {

        timeLeft--;

        lastTimerUpdate = now;

        if (timeLeft <= 0) {

            timeLeft = 0;
            endGame();
        }
    }
}

// CHECK EXIT
function checkExit() {

    if (score !== crystals.length) return;

    const dx =
        player.x + player.size / 2 - exit.x;

    const dy =
        player.y + player.size / 2 - exit.y;

    if (Math.hypot(dx, dy) < 30) {

        gameState = "won";

        if (currentLevel === levels.length - 1) {

            gameState = "completed";

            showOverlay(
                "YOU ESCAPED!",
                `All three mazes conquered! Total crystals: ${totalScore}`,
                "PLAY AGAIN"
            );
        }

        else {

            showOverlay(
                "LEVEL COMPLETE!",
                `${levels[currentLevel].name} completed. Get ready for the next maze!`,
                "NEXT LEVEL"
            );
        }
    }
}

// GAME OVER
function endGame() {

    gameState = "gameover";

    showOverlay(
        "GAME OVER",
        "Your energy has run out. Try again, runner.",
        "RESTART LEVEL"
    );
}

// UPDATE GAME
function update() {

    if (gameState !== "playing") return;

    movePlayer();

    collectCrystals();

    moveEnemies();

    if (gameState !== "playing") return;

    updateTimer();

    if (gameState !== "playing") return;

    checkExit();
}

// DRAW BACKGROUND
function drawBackground() {

    ctx.fillStyle = "#101827";

    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#1b293a";
    ctx.lineWidth = 1;

    for (let x = 0; x <= canvas.width; x += 40) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += 40) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// DRAW WALLS
function drawWalls() {

    walls.forEach(wall => {

        ctx.shadowBlur = 10;
        ctx.shadowColor = "#354c69";

        ctx.fillStyle = "#35445a";

        ctx.fillRect(
            wall.x,
            wall.y,
            wall.width,
            wall.height
        );

        ctx.strokeStyle = "#617b9c";
        ctx.strokeRect(
            wall.x,
            wall.y,
            wall.width,
            wall.height
        );
    });

    ctx.shadowBlur = 0;
}

// DRAW CRYSTALS
function drawCrystals() {

    crystals.forEach(crystal => {

        if (crystal.collected) return;

        ctx.shadowBlur = 20;
        ctx.shadowColor = "#ffcc00";

        ctx.fillStyle = "#ffcc00";

        ctx.beginPath();

        ctx.arc(
            crystal.x,
            crystal.y,
            8,
            0,
            Math.PI * 2
        );

        ctx.fill();
    });

    ctx.shadowBlur = 0;
}

// DRAW EXIT
function drawExit() {

    const unlocked = score === crystals.length;

    ctx.shadowBlur = 25;
    ctx.shadowColor = unlocked ? "#00ff88" : "#ff00ff";

    ctx.strokeStyle = unlocked ? "#00ff88" : "#ff00ff";
    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.arc(
        exit.x,
        exit.y,
        exit.size / 2,
        0,
        Math.PI * 2
    );

    ctx.stroke();

    ctx.shadowBlur = 0;
}

// DRAW ENEMIES
function drawEnemies() {

    enemies.forEach(enemy => {

        ctx.shadowBlur = 20;
        ctx.shadowColor = "#ff3030";

        ctx.fillStyle = "#ff3030";

        ctx.beginPath();

        ctx.arc(
            enemy.x,
            enemy.y,
            enemy.size / 2,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // Enemy eyes
        ctx.shadowBlur = 0;
        ctx.fillStyle = "white";

        ctx.beginPath();
        ctx.arc(enemy.x - 4, enemy.y - 2, 2, 0, Math.PI * 2);
        ctx.arc(enemy.x + 4, enemy.y - 2, 2, 0, Math.PI * 2);
        ctx.fill();
    });

    ctx.shadowBlur = 0;
}

// DRAW PLAYER
function drawPlayer() {

    ctx.shadowBlur = 25;
    ctx.shadowColor = player.color;

    ctx.fillStyle = player.color;

    ctx.fillRect(
        player.x,
        player.y,
        player.size,
        player.size
    );

    ctx.shadowBlur = 0;
}

// UPDATE HUD
function updateHUD() {

    const level = levels[currentLevel];

    levelDisplay.textContent =
        String(currentLevel + 1).padStart(2, "0");

    energyDisplay.textContent =
        `${score}/${crystals.length}`;

    livesDisplay.textContent =
        "♥ ".repeat(lives).trim() || "0";

    livesDisplay.style.color =
        lives <= 1 ? "#ff3030" : "#00ff88";

    timerDisplay.textContent =
        `${timeLeft}s`;

    timerDisplay.style.color =
        timeLeft <= 15 ? "#ff3030" : "#00f5ff";
}

// DRAW GAME
function draw() {

    drawBackground();

    if (gameState === "menu") return;

    drawWalls();
    drawCrystals();
    drawExit();
    drawEnemies();
    drawPlayer();

    updateHUD();

    // LEVEL NAME
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";

    ctx.fillText(
        levels[currentLevel].name,
        20,
        canvas.height - 15
    );
}

// MAIN GAME LOOP
function gameLoop() {

    update();
    draw();

    requestAnimationFrame(gameLoop);
}

// INITIALIZE
showOverlay(
    "ECHO RUNNER",
    "Collect every energy crystal. Avoid enemy drones. Find the exit.",
    "START GAME"
);

gameLoop();
