
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Screen references
const menuScreen = document.getElementById("menu-screen");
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
    const gradient = ctx.createLinearGradient(
        0, 0, canvas.width, canvas.height
    );

    gradient.addColorStop(0, "#07152c");
    gradient.addColorStop(1, "#15103b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    stars.forEach(star => {
        ctx.fillStyle = `rgba(255,255,255,${star.brightness})`;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();

        // Star movement
        star.y += 0.4;

        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    // Glowing space atmosphere
    ctx.save();

    ctx.shadowColor = "#5b42ff";
    ctx.shadowBlur = 35;
    ctx.fillStyle = "rgba(91, 66, 255, 0.08)";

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
    // Floating cloud docks
    drawCloud(60, 440, 1.5);
    drawCloud(680, 440, 1.5);
    drawCloud(350, 510, 0.9);

    // Left platform
    ctx.fillStyle = "#263b63";
    ctx.fillRect(0, 450, 250, 100);

    // Right platform
    ctx.fillRect(650, 450, 250, 100);

    // Platform borders
    ctx.strokeStyle = "#00eaff";
    ctx.lineWidth = 3;

    ctx.strokeRect(0, 450, 250, 100);
    ctx.strokeRect(650, 450, 250, 100);

    // Dock lights
    for (let x = 25; x < 240; x += 45) {
        ctx.fillStyle = "#00eaff";
        ctx.fillRect(x, 465, 15, 5);
    }

    for (let x = 675; x < 890; x += 45) {
        ctx.fillStyle = "#00eaff";
        ctx.fillRect(x, 465, 15, 5);
    }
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
    
    flywheel.angle += 0.03;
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
    if (keys.ArrowUp) player.y -= player.speed;
    if (keys.ArrowDown) player.y += player.speed;
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(canvas.height - player.height, player.y)
    );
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

    // Check collision with target
    const dx = harpoon.x - target.x;
    const dy = harpoon.y - target.y;
    const distance = Math.hypot(dx, dy);

    if (distance < target.radius + 5) {
        harpoon.active = false;
        target.attached = true;

        document.getElementById("message").textContent =
            "TARGET CONNECTED!";
    }

    // Reset when harpoon leaves the canvas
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
// Start mission
startBtn.addEventListener("click", () => {
    menuScreen.classList.add("hidden");
    instructionsScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    gameStarted = true;
    gameOver = false;
    isPaused = false;

    player.x = 100;
    player.y = 380;

    harpoon.active = false;

    document.getElementById("status").textContent = "ACTIVE";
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

    currentLevel = 1;
    speed = 0;
    redline = 100;

    player.x = 100;
    player.y = 380;

    harpoon.active = false;
    harpoon.x = 0;
    harpoon.y = 0;

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    document.getElementById("level").textContent = "1";
    document.getElementById("speed").textContent = "0";
    document.getElementById("redline").textContent = "100";
    document.getElementById("status").textContent = "ACTIVE";
    document.getElementById("message").textContent = "";

    document.getElementById("pauseBtn").textContent = "PAUSE";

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