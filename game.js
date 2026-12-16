
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Screen references
const menuScreen = document.getElementById("menu-screen");
const levelCompleteScreen = document.getElementById("level-complete");
const levelCompleteTitle = document.getElementById("level-complete-title");
const nextLevelBtn = document.getElementById("next-level-btn");
const gameOverScreen = document.getElementById("game-over-screen");
const retryBtn = document.getElementById("retry-btn");

const gameScreen = document.getElementById("game-screen");
const instructionsScreen = document.getElementById("instructions-screen");

const startBtn = document.getElementById("startBtn");
const howToPlayBtn = document.getElementById("howToPlayBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");

// Game state
let gameStarted = false;
let gameOver = false;
let currentLevel = 1;
let isPaused = false;

let speed = 0;
let redline = 100;
// Keyboard controls
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

document.addEventListener("keydown", (event) => {
    if (event.key in keys) {
        keys[event.key] = true;
        event.preventDefault();
    }
});

document.addEventListener("keyup", (event) => {
    if (event.key in keys) {
        keys[event.key] = false;
    }
});

// Player configuration
const player = {
    x: 100,
    y: 380,
    width: 35,
    height: 45,
    speed: 5
};

// Harpoon configuration
const harpoon = {
    x: 0,
    y: 0,
    active: false,
    targetX: 0,
    targetY: 0,
    vx: 0,
    vy: 0,
    speed: 9
};

// Harpoon target
const target = {
    x: 700,
    y: 300,
    radius: 25,
    attached: false
};

// Flywheel configuration
const flywheel = {
    x: 700,
    y: 300,
    radius: 45,
    angle: 0,
    rpm: 0
};

// Update flywheel RPM
// Update flywheel RPM
function updateFlywheel() {

    // UP arrow increases RPM
    if (keys.ArrowUp) {
        flywheel.rpm += 1;
    }

    // DOWN arrow decreases RPM
    if (keys.ArrowDown) {
        flywheel.rpm -= 1;
    }

    // Keep RPM within limits
    flywheel.rpm = Math.max(0, Math.min(flywheel.rpm, 120));

    // Rotate according to RPM
    flywheel.angle += flywheel.rpm * 0.001;

    // Update HUD
    document.getElementById("speed").textContent =
        Math.round(flywheel.rpm);

    document.getElementById("status").textContent =
        flywheel.rpm >= redline ? "REDLINE!" : "STABLE";
if (flywheel.rpm >= redline) {
    gameOver = true;

    gameOverScreen.classList.remove("hidden");
    levelCompleteScreen.classList.add("hidden");

    document.getElementById("status").textContent = "FAILED";
    document.getElementById("message").textContent =
        "MISSION FAILED! FLYWHEEL OVERLOADED!";
}
}
// Space background
let stars = [];

for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        brightness: Math.random()
    });
}


function drawBackground() {

const backgrounds = [
    ["#061a3a", "#102d59", "#0878df"],
    ["#1b0b35", "#35105c", "#9238df"],
    ["#061a3a", "#102d59", "#0878df"],
    ["#1b0b35", "#35105c", "#9238df"],
    ["#061a3a", "#102d59", "#0878df"]
];
    const bg = backgrounds[currentLevel - 1];

    const gradient = ctx.createLinearGradient(
        0, 0, canvas.width, canvas.height
    );

    gradient.addColorStop(0, bg[0]);
    gradient.addColorStop(1, bg[1]);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Stars
    stars.forEach(star => {
        ctx.fillStyle = `rgba(255,255,255,${star.brightness})`;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();

        star.y += 0.4;

        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    // Level-specific atmosphere
    ctx.save();

    ctx.shadowColor = bg[2];
    ctx.shadowBlur = 40;
    ctx.fillStyle = bg[2];

    ctx.globalAlpha = 0.12;

    ctx.beginPath();
    ctx.arc(450, 250, 180, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}


function drawCloud(x, y, scale) {
    ctx.save();
    ctx.fillStyle = "#829fc9";
    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.arc(x, y, 25 * scale, 0, Math.PI * 2);
    ctx.arc(x + 25 * scale, y - 15 * scale, 30 * scale, 0, Math.PI * 2);
    ctx.arc(x + 55 * scale, y, 25 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawDocks() {

    const dockColors = [
        "#0878df",
        "#9238df",
        "#0878df",
        "#9238df",
        "#0878df"
    ];

    const color = dockColors[currentLevel - 1];

    ctx.save();

    ctx.fillStyle = "#182b4a";
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;

    // Main left and right platforms
    ctx.fillRect(0, 450, 250, 100);
    ctx.strokeRect(0, 450, 250, 100);

    ctx.fillRect(650, 450, 250, 100);
    ctx.strokeRect(650, 450, 250, 100);

    // Level 2: One middle platform
    if (currentLevel === 2) {
        ctx.fillRect(350, 350, 180, 20);
        ctx.strokeRect(350, 350, 180, 20);
    }

    // Level 3: Two side barriers
    if (currentLevel === 3) {
        ctx.fillRect(300, 270, 20, 130);
        ctx.strokeRect(300, 270, 20, 130);

        ctx.fillRect(580, 270, 20, 130);
        ctx.strokeRect(580, 270, 20, 130);
    }

    // Level 4: Two small platforms
    if (currentLevel === 4) {
        ctx.fillRect(250, 380, 120, 20);
        ctx.strokeRect(250, 380, 120, 20);

        ctx.fillRect(530, 380, 120, 20);
        ctx.strokeRect(530, 380, 120, 20);
    }

    // Level 5: Central final platform
    if (currentLevel === 5) {
        ctx.fillRect(380, 280, 140, 20);
        ctx.strokeRect(380, 280, 140, 20);

        ctx.fillRect(250, 350, 100, 20);
        ctx.strokeRect(250, 350, 100, 20);

        ctx.fillRect(550, 350, 100, 20);
        ctx.strokeRect(550, 350, 100, 20);
    }

    // Platform lights
    for (let x = 25; x < 240; x += 45) {
        ctx.fillStyle = color;
        ctx.fillRect(x, 465, 15, 5);
    }

    for (let x = 675; x < 890; x += 45) {
        ctx.fillStyle = color;
        ctx.fillRect(x, 465, 15, 5);
    }

    ctx.restore();
}
// Draw harpoon target
function drawTarget() {
    ctx.save();

    ctx.shadowColor = "#ffcc00";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#ffcc00";

    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();
}

// Draw rotating flywheel
function drawFlywheel() {
    ctx.save();

    ctx.translate(flywheel.x, flywheel.y);

    
    ctx.rotate(flywheel.angle);

    // Outer circle
    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 20;
    ctx.strokeStyle = "#00eaff";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.arc(0, 0, flywheel.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner circle
    ctx.fillStyle = "#263b63";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    // Rotation spokes
    ctx.strokeStyle = "#ffcc00";
    ctx.lineWidth = 5;

    for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);

        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(flywheel.radius - 5, 0);
        ctx.stroke();
    }

    ctx.restore();
}
// Mouse firing controls
function fireHarpoon(targetX, targetY) {
    if (harpoon.active) return;

    harpoon.x = player.x + player.width / 2;
    harpoon.y = player.y;

    const dx = targetX - harpoon.x;
    const dy = targetY - harpoon.y;

    const distance = Math.hypot(dx, dy);

    if (distance === 0) return;

    harpoon.vx = (dx / distance) * harpoon.speed;
    harpoon.vy = (dy / distance) * harpoon.speed;

    harpoon.active = true;
    console.log("Harpoon fired!", harpoon.x, harpoon.y);
}

// Mouse click event
canvas.addEventListener("click", (event) => {
    console.log("Canvas clicked!");

    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) * canvas.width / rect.width;

    const mouseY =
        (event.clientY - rect.top) * canvas.height / rect.height;

    fireHarpoon(mouseX, mouseY);
});
// Main drawing function


function movePlayer() {

    // Level-specific obstacles
    let obstacles = [];

    if (currentLevel === 2) {
        obstacles = [
            { x: 350, y: 350, width: 180, height: 20 }
        ];
    }

    if (currentLevel === 3) {
        obstacles = [
            { x: 300, y: 270, width: 20, height: 130 },
            { x: 580, y: 270, width: 20, height: 130 }
        ];
    }

    if (currentLevel === 4) {
        obstacles = [
            { x: 250, y: 380, width: 120, height: 20 },
            { x: 530, y: 380, width: 120, height: 20 }
        ];
    }

    if (currentLevel === 5) {
        obstacles = [
            { x: 380, y: 280, width: 140, height: 20 },
            { x: 250, y: 350, width: 100, height: 20 },
            { x: 550, y: 350, width: 100, height: 20 }
        ];
    }

    function isColliding(x, y) {
        return obstacles.some(obstacle =>
            x < obstacle.x + obstacle.width &&
            x + player.width > obstacle.x &&
            y < obstacle.y + obstacle.height &&
            y + player.height > obstacle.y
        );
    }

    // Calculate movement
    let moveX = 0;
    let moveY = 0;

    if (keys.ArrowLeft) moveX--;
    if (keys.ArrowRight) moveX++;
    if (keys.ArrowUp) moveY--;
    if (keys.ArrowDown) moveY++;

    // Normalize diagonal movement
    const length = Math.hypot(moveX, moveY);

    if (length > 0) {
        moveX = (moveX / length) * player.speed;
        moveY = (moveY / length) * player.speed;
    }

    // Check horizontal movement
    let nextX = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x + moveX)
    );

    if (!isColliding(nextX, player.y)) {
        player.x = nextX;
    }

    // Check vertical movement
    let nextY = Math.max(
        0,
        Math.min(canvas.height - player.height, player.y + moveY)
    );

    if (!isColliding(player.x, nextY)) {
        player.y = nextY;
    }
}

function drawPlayer() {
    ctx.save();

    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#00eaff";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        player.x + 9,
        player.y + 8,
        17,
        10
    );

    ctx.restore();
}

function updateHarpoon() {
    if (!harpoon.active) return;

    harpoon.x += harpoon.vx;
    harpoon.y += harpoon.vy;

    // Level obstacles
    let obstacles = [];

    if (currentLevel === 2) {
        obstacles = [
            { x: 350, y: 350, width: 180, height: 20 }
        ];
    }

    if (currentLevel === 3) {
        obstacles = [
            { x: 300, y: 270, width: 20, height: 130 },
            { x: 580, y: 270, width: 20, height: 130 }
        ];
    }

    if (currentLevel === 4) {
        obstacles = [
            { x: 250, y: 380, width: 120, height: 20 },
            { x: 530, y: 380, width: 120, height: 20 }
        ];
    }

    if (currentLevel === 5) {
        obstacles = [
            { x: 380, y: 280, width: 140, height: 20 },
            { x: 250, y: 350, width: 100, height: 20 },
            { x: 550, y: 350, width: 100, height: 20 }
        ];
    }

    const hitObstacle = obstacles.some(obstacle =>
        harpoon.x >= obstacle.x &&
        harpoon.x <= obstacle.x + obstacle.width &&
        harpoon.y >= obstacle.y &&
        harpoon.y <= obstacle.y + obstacle.height
    );

    if (hitObstacle) {
        harpoon.active = false;
        document.getElementById("message").textContent =
            "HARPOON BLOCKED! TRY ANOTHER PATH.";
        return;
    }

    // Target collision
    const dx = harpoon.x - target.x;
    const dy = harpoon.y - target.y;
    const distance = Math.hypot(dx, dy);

    if (distance < target.radius + 5) {
        harpoon.active = false;
        target.attached = true;

        if (flywheel.rpm >= redline) return;

        gameOver = true;

        if (currentLevel < 5) {
            levelCompleteTitle.textContent =
                "LEVEL " + currentLevel + " COMPLETED!";

            nextLevelBtn.textContent =
                "LEVEL " + (currentLevel + 1);

            nextLevelBtn.style.display = "inline-block";

        } else {
            levelCompleteTitle.textContent =
                "🏆 SPACE DOCKS SAVED!";

            nextLevelBtn.style.display = "none";
        }

        levelCompleteScreen.classList.remove("hidden");
        document.getElementById("message").textContent = "";
    }

    // Reset harpoon outside canvas
    if (
        harpoon.x < 0 ||
        harpoon.x > canvas.width ||
        harpoon.y < 0 ||
        harpoon.y > canvas.height
    ) {
        harpoon.active = false;
    }
}
function drawHarpoon() {

    // Draw tether when target is connected
    if (target.attached) {
        ctx.save();

        ctx.strokeStyle = "#00eaff";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#00eaff";
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.moveTo(
            player.x + player.width / 2,
            player.y
        );
        ctx.lineTo(target.x, target.y);
        ctx.stroke();

        ctx.restore();
        return;
    }

    if (!harpoon.active) return;

    ctx.save();

    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 8;
    ctx.shadowColor = "#ffcc00";
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.moveTo(
        harpoon.x - harpoon.vx * 3,
        harpoon.y - harpoon.vy * 3
    );
    ctx.lineTo(harpoon.x, harpoon.y);
    ctx.stroke();

    ctx.restore();
}

function drawGame() {
    drawBackground();
    drawDocks();

    drawTarget();
    updateFlywheel();
    drawFlywheel();

    movePlayer();
    drawPlayer();

    updateHarpoon();
    drawHarpoon();
}

function animate() {
    if (gameStarted && !gameOver && !isPaused) {
        drawGame();
    }

    requestAnimationFrame(animate);
}
startBtn.addEventListener("click", () => {
    menuScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    gameStarted = true;
    gameOver = false;
    isPaused = false;

    // Reset mission
    currentLevel = 1;
    speed = 0;
    flywheel.rpm = 0;
    flywheel.angle = 0;
    target.attached = false;

    player.x = 100;
    player.y = 380;

    harpoon.active = false;

    document.getElementById("level").textContent = "1";
    document.getElementById("speed").textContent = "0";
    document.getElementById("status").textContent = "ACTIVE";
    document.getElementById("redline").textContent = redline;
    document.getElementById("pauseBtn").textContent = "PAUSE";
    document.getElementById("message").textContent = "";
});


// Open instructions
howToPlayBtn.addEventListener("click", () => {
    menuScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    instructionsScreen.classList.remove("hidden");
});

// Return to main menu
backToMenuBtn.addEventListener("click", () => {
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    menuScreen.classList.remove("hidden");
});
// Pause button
document.getElementById("pauseBtn").addEventListener("click", () => {
    if (!gameStarted || gameOver) return;

    isPaused = !isPaused;

    document.getElementById("pauseBtn").textContent =
        isPaused ? "RESUME" : "PAUSE";
});

// Restart button
document.getElementById("restartBtn").addEventListener("click", () => {

    gameStarted = true;
    gameOver = false;
    isPaused = false;

    // Reset game values
    currentLevel = 1;
    speed = 0;
    redline = 100;

    flywheel.rpm = 0;
    flywheel.angle = 0;
    target.attached = false;

    // Reset player
    player.x = 100;
    player.y = 380;

    // Reset harpoon
    harpoon.active = false;
    harpoon.x = 0;
    harpoon.y = 0;

    // Reset keyboard
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    // Reset HUD
    document.getElementById("level").textContent = "1";
    document.getElementById("speed").textContent = "0";
    document.getElementById("redline").textContent = "100";
    document.getElementById("status").textContent = "ACTIVE";
    document.getElementById("message").textContent = "";
    document.getElementById("pauseBtn").textContent = "PAUSE";

    // Show gameplay screen
    gameScreen.classList.remove("hidden");
    menuScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");

});

// Main menu button
document.getElementById("menuBtn").addEventListener("click", () => {
    gameStarted = false;
    gameOver = false;
    isPaused = false;

    menuScreen.classList.remove("hidden");
    gameScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");

    document.getElementById("pauseBtn").textContent = "PAUSE";

    player.x = 100;
    player.y = 380;
    harpoon.active = false;
});
animate();

nextLevelBtn.addEventListener("click", () => {

    if (currentLevel >= 5) return;

    currentLevel++;

const levels = [
    { x: 700, y: 300, redline: 100 }, // Level 1 - Blue
    { x: 750, y: 180, redline: 95 },  // Level 2 - Purple
    { x: 700, y: 180, redline: 90 },  // Level 3 - Blue
    { x: 750, y: 250, redline: 85 },  // Level 4 - Purple
    { x: 500, y: 180, redline: 80 }  // Level 5 - Blue
];
    const levelNames = [
        "TRAINING DOCK",
        "DUAL FLYWHEEL",
        "CABLE CRISIS",
        "SPLIT CLOUD DOCKS",
        "FINAL SPACE CHALLENGE"
    ];

    const next = levels[currentLevel - 1];

    target.x = next.x;
    target.y = next.y;

    flywheel.x = next.x;
    flywheel.y = next.y;
    flywheel.rpm = 0;
    flywheel.angle = 0;

    redline = next.redline;
    target.attached = false;

    player.x = 100;
    player.y = 380;

    harpoon.active = false;

    gameOver = false;
    gameStarted = true;
    isPaused = false;

    document.getElementById("level").textContent = currentLevel;
    document.getElementById("speed").textContent = "0";
    document.getElementById("redline").textContent = redline;
    document.getElementById("status").textContent = "ACTIVE";
    document.getElementById("message").textContent =
        levelNames[currentLevel - 1];

    levelCompleteScreen.classList.add("hidden");

    document.getElementById("pauseBtn").textContent = "PAUSE";
});

retryBtn.addEventListener("click", () => {

    gameOver = false;
    gameStarted = true;
    isPaused = false;

    currentLevel = 1;
    redline = 100;

    flywheel.rpm = 0;
    flywheel.angle = 0;

    target.x = 700;
    target.y = 300;
    target.attached = false;

    player.x = 100;
    player.y = 380;

    harpoon.active = false;

    document.getElementById("level").textContent = "1";
    document.getElementById("speed").textContent = "0";
    document.getElementById("redline").textContent = "100";
    document.getElementById("status").textContent = "ACTIVE";
    document.getElementById("message").textContent = "";
    document.getElementById("pauseBtn").textContent = "PAUSE";

    gameOverScreen.classList.add("hidden");
    levelCompleteScreen.classList.add("hidden");

});