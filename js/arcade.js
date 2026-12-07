
"use strict";

/* ==========================================
   REBECCA.EXE — ARCADE MODE 2.0
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const root = document.documentElement;
    const arcadeButton = document.getElementById("arcade");

    if (!arcadeButton) return;

    let active = false;
    let soundEnabled = false;
    let audioContext = null;
    let score = 0;
    let unlocked = false;
    let bootTimers = [];
    let toastTimer = null;
    let observer = null;

    const explored = new Set();

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* ==========================================
       CREATE ARCADE INTERFACE
       ========================================== */

    const arcadeUI = document.createElement("div");

    arcadeUI.className = "arcade-only";
    arcadeUI.id = "arcade-interface";

    arcadeUI.innerHTML = `
        <div id="arcade-boot" hidden>
            <div class="arcade-boot-screen">

                <h2 class="arcade-boot-title">
                    REBECCA.EXE
                </h2>

                <div
                    class="arcade-boot-lines"
                    id="arcade-boot-lines"
                ></div>

                <div class="arcade-loading-track">
                    <div
                        class="arcade-loading-fill"
                        id="arcade-loading-fill"
                    ></div>
                </div>

                <button id="arcade-skip">
                    Skip startup
                </button>

            </div>
        </div>

        <div id="arcade-toast"
             role="status"
             aria-live="polite"
             hidden>
        </div>

        <dialog id="arcade-game"
                aria-labelledby="arcade-game-title">

            <div class="arcade-dialog-header">

                <h2 id="arcade-game-title">
                    STAR RUNNER
                </h2>

                <button id="arcade-game-close">
                    Close
                </button>

            </div>

            <div class="arcade-game-stats">

                <span>
                    SCORE:
                    <span id="game-score">0</span>
                </span>

                <span>
                    LIVES:
                    <span id="game-lives">3</span>
                </span>

                <span>
                    BEST:
                    <span id="game-best">0</span>
                </span>

            </div>

            <canvas
                id="arcade-canvas"
                width="640"
                height="400"
                aria-label="Star Runner space game"
            ></canvas>

            <p class="arcade-game-instructions">
                Navigate your ship through space.
                Collect green stars and avoid asteroids.
                Use arrow keys, WASD, touch controls,
                or drag your ship across the screen.
            </p>

            <div class="arcade-game-controls">

                <button data-move="left"
                        aria-label="Move left">
                    ◀
                </button>

                <button data-move="up"
                        aria-label="Move up">
                    ▲
                </button>

                <button data-move="down"
                        aria-label="Move down">
                    ▼
                </button>

                <button data-move="right"
                        aria-label="Move right">
                    ▶
                </button>

            </div>

            <div class="arcade-game-controls">

                <button id="arcade-game-start">
                    Start game
                </button>

                <button id="arcade-game-pause">
                    Pause
                </button>

            </div>

            <div id="arcade-game-status"
                 role="status">
                READY PLAYER ONE
            </div>

        </dialog>

        <dialog id="arcade-secret"
                aria-labelledby="arcade-secret-heading">

            <div class="arcade-dialog-header">

                <h2 id="arcade-secret-heading">
                    SECRET TERMINAL
                </h2>

                <button id="arcade-secret-close">
                    Close
                </button>

            </div>

            <h3 class="arcade-secret-title"
                id="arcade-secret-title">
                ACCESS LOCKED
            </h3>

            <p class="arcade-secret-message"
               id="arcade-secret-message">
                Some secrets are older than the internet.
                Enter the legendary gaming code.
            </p>

            <div class="arcade-code-pad">

                <button class="code-up"
                        data-code="ArrowUp"
                        aria-label="Up">
                    ▲
                </button>

                <button class="code-left"
                        data-code="ArrowLeft"
                        aria-label="Left">
                    ◀
                </button>

                <button class="code-down"
                        data-code="ArrowDown"
                        aria-label="Down">
                    ▼
                </button>

                <button class="code-right"
                        data-code="ArrowRight"
                        aria-label="Right">
                    ▶
                </button>

                <button class="code-b"
                        data-code="b">
                    B
                </button>

                <button class="code-a"
                        data-code="a">
                    A
                </button>

            </div>

            <p id="arcade-code-progress"
               role="status"
               style="text-align:center">
                0 / 10
            </p>

        </dialog>
    `;

    document.body.appendChild(arcadeUI);

    /* ==========================================
       PLAYER HUD
       ========================================== */

    const hud = document.createElement("div");

    hud.id = "arcade-hud";
    hud.className = "arcade-only";

    hud.innerHTML = `
        <div class="arcade-player">

            <span class="arcade-status">
                PLAYER 01
            </span>

            <span class="arcade-score">
                SCORE:
                <span id="arcade-score-value">
                    000000
                </span>
            </span>

        </div>

        <div class="arcade-actions">

            <button id="arcade-play">
                Play game
            </button>

            <button id="arcade-sound"
                    aria-pressed="false">
                Sound off
            </button>

            <button id="arcade-terminal">
                Secret
            </button>

            <button id="arcade-exit">
                Exit arcade
            </button>

        </div>
    `;

    const header = document.querySelector(".site-header");

    if (header) {
        header.after(hud);
    } else {
        document.body.prepend(hud);
    }

    const $ = id => document.getElementById(id);

    const boot = $("arcade-boot");
    const toast = $("arcade-toast");
    const gameDialog = $("arcade-game");
    const secretDialog = $("arcade-secret");

    /* ==========================================
       RETRO SOUND ENGINE
       No external audio files required
       ========================================== */

    function beep(
        frequency = 440,
        duration = 0.08,
        volume = 0.025,
        delay = 0
    ) {

        if (!soundEnabled || !active) return;

        try {

            const AudioClass =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioClass) return;

            if (!audioContext) {
                audioContext = new AudioClass();
            }

            if (audioContext.state === "suspended") {
                audioContext.resume().catch(() => {});
            }

            const oscillator =
                audioContext.createOscillator();

            const gain =
                audioContext.createGain();

            const start =
                audioContext.currentTime + delay;

            oscillator.type = "square";

            oscillator.frequency.setValueAtTime(
                frequency,
                start
            );

            gain.gain.setValueAtTime(
                volume,
                start
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                start + duration
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start(start);
            oscillator.stop(start + duration);

        } catch {
            // Arcade remains playable without sound.
        }

    }

    function successSound() {

        beep(523, 0.1, 0.025, 0);
        beep(659, 0.1, 0.025, 0.1);
        beep(784, 0.15, 0.025, 0.2);

    }

    $("arcade-sound").addEventListener("click", () => {

        soundEnabled = !soundEnabled;

        $("arcade-sound").textContent =
            soundEnabled ? "Sound on" : "Sound off";

        $("arcade-sound").setAttribute(
            "aria-pressed",
            String(soundEnabled)
        );

        if (soundEnabled) {
            successSound();
        }

    });

    /* ==========================================
       PLAYER SCORE
       ========================================== */

    function updateScore() {

        $("arcade-score-value").textContent =
            String(score).padStart(6, "0");

    }

    function notify(message) {

        if (!active) return;

        clearTimeout(toastTimer);

        toast.textContent = message;
        toast.hidden = false;

        toast.classList.remove("arcade-pop");

        void toast.offsetWidth;

        toast.classList.add("arcade-pop");

        toastTimer = setTimeout(() => {

            toast.hidden = true;

        }, 2200);

    }

    function addPoints(points, message) {

        if (!active) return;

        score += points;

        updateScore();

        if (message) {
            notify("+" + points + " POINTS — " + message);
        }

        successSound();

    }

    function rewardOnce(id, points, message) {

        if (!active || explored.has(id)) return;

        explored.add(id);

        addPoints(points, message);

    }

    /* ==========================================
       ARCADE STARTUP SEQUENCE
       ========================================== */

    function finishBoot() {

        bootTimers.forEach(clearTimeout);
        bootTimers = [];

        boot.hidden = true;

        if (active) {

            $("arcade-play").focus({
                preventScroll: true
            });

            notify("SYSTEM ONLINE — WELCOME PLAYER 01");

        }

    }

    function startBoot() {

        bootTimers.forEach(clearTimeout);
        bootTimers = [];

        $("arcade-boot-lines").textContent = "";

        $("arcade-loading-fill").style.width = "0%";

        if (reducedMotion) {

            finishBoot();
            return;

        }

        boot.hidden = false;

        $("arcade-skip").focus({
            preventScroll: true
        });

        const lines = [
            "REBECCA.EXE VERSION 2.0",
            "INITIALIZING PERSONALITY...",
            "LOADING CREATIVE SYSTEMS... OK",
            "LOADING ARTWORK COLLECTION... OK",
            "CHECKING GAMER CREDENTIALS... OK",
            "ESTABLISHING ARCADE CONNECTION...",
            "ALL SYSTEMS ONLINE."
        ];

        lines.forEach((line, index) => {

            const timer = setTimeout(() => {

                if (!active) return;

                $("arcade-boot-lines").textContent +=
                    line + "\n";

                $("arcade-loading-fill").style.width =
                    ((index + 1) / lines.length * 100) + "%";

                beep(250 + index * 80, 0.05);

            }, index * 220);

            bootTimers.push(timer);

        });

        bootTimers.push(
            setTimeout(finishBoot, 1850)
        );

    }

    $("arcade-skip").addEventListener(
        "click",
        finishBoot
    );

    /* ==========================================
       REWARD EXPLORATION
       ========================================== */

    function startExploration() {

        if (!("IntersectionObserver" in window)) {
            return;
        }

        if (observer) {
            observer.disconnect();
        }

        observer = new IntersectionObserver(
            entries => {

                if (!active) return;

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    const section = entry.target;

                    rewardOnce(
                        "section-" + section.id,
                        50,
                        "NEW CHAPTER DISCOVERED"
                    );

                    if (!reducedMotion) {

                        section.classList.add(
                            "arcade-enter"
                        );

                    }

                    observer.unobserve(section);

                });

            },
            {
                threshold: 0.12
            }
        );

        document.querySelectorAll(".story").forEach(
            section => observer.observe(section)
        );

    }

    document.querySelectorAll(".story details").forEach(
        (details, index) => {

            details.addEventListener("toggle", () => {

                if (active && details.open) {

                    rewardOnce(
                        "story-" + index,
                        100,
                        "STORY EXPLORED"
                    );

                }

            });

        }
    );

    document.querySelectorAll("[data-art]").forEach(
        (link, index) => {

            link.addEventListener("click", () => {

                if (
                    active &&
                    !link.classList.contains(
                        "artwork-unavailable"
                    )
                ) {

                    rewardOnce(
                        "artwork-" + index,
                        75,
                        "ARTWORK DISCOVERED"
                    );

                }

            });

        }
    );

    /* ==========================================
       SECRET KONAMI CODE
       ========================================== */

    const konamiCode = [
        "ArrowUp",
        "ArrowUp",
        "ArrowDown",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "ArrowLeft",
        "ArrowRight",
        "b",
        "a"
    ];

    let codePosition = 0;

    function checkCode(key) {

        if (!active || unlocked) return;

        const normalized =
            key.length === 1
                ? key.toLowerCase()
                : key;

        if (!konamiCode.includes(normalized)) return;

        if (normalized === konamiCode[codePosition]) {

            codePosition++;

            beep(350 + codePosition * 60, 0.06);

        } else {

            codePosition =
                normalized === konamiCode[0]
                    ? 1
                    : 0;

        }

        $("arcade-code-progress").textContent =
            codePosition + " / 10";

        if (codePosition === konamiCode.length) {

            unlockSecret();

        }

    }

    function unlockSecret() {

        if (unlocked) return;

        unlocked = true;

        root.classList.add("arcade-unlocked");

        $("arcade-secret-title").textContent =
            "ACCESS GRANTED";

        $("arcade-secret-message").textContent =
            "You found the legendary Konami code. " +
            "Secret gold theme unlocked. " +
            "Curiosity has its rewards.";

        $("arcade-code-progress").textContent =
            "SECRET UNLOCKED";

        addPoints(1000, "SECRET CODE DISCOVERED");

        if (!secretDialog.open) {
            secretDialog.showModal();
        }

    }

    $("arcade-terminal").addEventListener("click", () => {

        if (!active) return;

        if (!secretDialog.open) {
            secretDialog.showModal();
        }

    });

    $("arcade-secret-close").addEventListener(
        "click",
        () => secretDialog.close()
    );

    document.querySelectorAll("[data-code]").forEach(
        button => {

            button.addEventListener("click", () => {

                checkCode(button.dataset.code);

            });

        }
    );

    /* ==========================================
       STAR RUNNER MINI-GAME
       Collect stars. Dodge asteroids.
       ========================================== */

    const canvas = $("arcade-canvas");
    const ctx = canvas.getContext("2d");

    const W = canvas.width;
    const H = canvas.height;

    const movement = new Set();

    let gameRunning = false;
    let gamePaused = false;
    let gameFrame = null;
    let gameScore = 0;
    let lives = 3;
    let bestScore = 0;
    let lastTime = 0;
    let spawnClock = 0;
    let starClock = 0;
    let invincible = 0;
    let elapsed = 0;

    let asteroids = [];
    let collectibles = [];

    let dragging = false;

    const player = {
        x: W / 2,
        y: H - 55,
        speed: 260
    };

    const backgroundStars = Array.from(
        { length: 90 },
        () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            size: Math.random() > 0.85 ? 2 : 1,
            speed: 15 + Math.random() * 45
        })
    );

    try {

        bestScore = Math.max(
            0,
            Number(
                localStorage.getItem(
                    "rebecca-star-runner-best"
                )
            ) || 0
        );

    } catch {
        bestScore = 0;
    }

    function updateGameStats() {

        $("game-score").textContent = gameScore;
        $("game-lives").textContent = lives;
        $("game-best").textContent = bestScore;

    }

    updateGameStats();

    function clamp(value, min, max) {

        return Math.max(min, Math.min(max, value));

    }

    function drawBackground() {

        if (!ctx) return;

        ctx.fillStyle = "#030309";
        ctx.fillRect(0, 0, W, H);

        backgroundStars.forEach(star => {

            ctx.fillStyle =
                star.size === 2
                    ? "#b65cff"
                    : "#77778e";

            ctx.fillRect(
                Math.floor(star.x),
                Math.floor(star.y),
                star.size,
                star.size
            );

        });

    }

    function drawShip() {

        if (
            invincible > 0 &&
            Math.floor(invincible * 6) % 2 === 0
        ) {
            return;
        }

        ctx.save();

        ctx.translate(
            Math.round(player.x),
            Math.round(player.y)
        );

        ctx.fillStyle = "#74fbd5";

        ctx.fillRect(-4, -15, 8, 6);
        ctx.fillRect(-8, -9, 16, 8);
        ctx.fillRect(-13, -1, 26, 10);

        ctx.fillStyle = "#b65cff";

        ctx.fillRect(-13, 3, 5, 10);
        ctx.fillRect(8, 3, 5, 10);

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(-3, -6, 6, 7);

        ctx.fillStyle = "#ff43dc";

        ctx.fillRect(-4, 10, 8, 6);

        ctx.fillStyle = "#ffe66d";

        ctx.fillRect(-2, 16, 4, 5);

        ctx.restore();

    }

    function drawAsteroid(asteroid) {

        const r = asteroid.radius;

        ctx.save();

        ctx.translate(
            Math.round(asteroid.x),
            Math.round(asteroid.y)
        );

        ctx.fillStyle = "#655572";

        ctx.beginPath();

        ctx.moveTo(-r * 0.5, -r);
        ctx.lineTo(r * 0.5, -r);
        ctx.lineTo(r, -r * 0.3);
        ctx.lineTo(r * 0.8, r * 0.7);
        ctx.lineTo(0, r);
        ctx.lineTo(-r, r * 0.5);
        ctx.lineTo(-r, -r * 0.4);

        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#9a819e";

        ctx.fillRect(
            -r * 0.4,
            -r * 0.5,
            r * 0.4,
            r * 0.3
        );

        ctx.fillStyle = "#40364d";

        ctx.fillRect(
            r * 0.1,
            r * 0.1,
            r * 0.45,
            r * 0.4
        );

        ctx.restore();

    }

    function drawCollectible(star) {

        ctx.save();

        ctx.translate(
            Math.round(star.x),
            Math.round(star.y)
        );

        ctx.fillStyle = "#74fbd5";

        ctx.fillRect(-3, -10, 6, 20);
        ctx.fillRect(-10, -3, 20, 6);

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(-3, -3, 6, 6);

        ctx.restore();

    }

    function drawMessage(title, subtitle) {

        ctx.fillStyle = "rgba(3, 3, 9, .8)";
        ctx.fillRect(0, 0, W, H);

        ctx.textAlign = "center";

        ctx.fillStyle = "#74fbd5";
        ctx.font = "bold 32px monospace";

        ctx.fillText(
            title,
            W / 2,
            H / 2 - 15
        );

        ctx.fillStyle = "#ffe66d";
        ctx.font = "16px monospace";

        ctx.fillText(
            subtitle,
            W / 2,
            H / 2 + 25
        );

    }

    function drawGame() {

        if (!ctx) return;

        drawBackground();

        asteroids.forEach(drawAsteroid);

        collectibles.forEach(drawCollectible);

        drawShip();

    }

    function drawReady() {

        if (!ctx) return;

        drawBackground();

        drawMessage(
            "STAR RUNNER",
            "PRESS START TO PLAY"
        );

    }

    function spawnAsteroid() {

        const radius = 12 + Math.random() * 17;

        asteroids.push({
            x: radius + Math.random() * (W - radius * 2),
            y: -radius,
            radius,
            speed: 85 + Math.random() * 65 +
                Math.min(elapsed * 3, 180)
        });

    }

    function spawnCollectible() {

        collectibles.push({
            x: 25 + Math.random() * (W - 50),
            y: -15,
            speed: 100 + Math.random() * 45
        });

    }

    function collides(object, radius) {

        const dx = player.x - object.x;
        const dy = player.y - object.y;

        return Math.hypot(dx, dy) < radius;

    }

    function updateGame(dt) {

        elapsed += dt;

        let dx = 0;
        let dy = 0;

        if (movement.has("left")) dx--;
        if (movement.has("right")) dx++;
        if (movement.has("up")) dy--;
        if (movement.has("down")) dy++;

        const length = Math.hypot(dx, dy) || 1;

        player.x = clamp(
            player.x + dx / length * player.speed * dt,
            18,
            W - 18
        );

        player.y = clamp(
            player.y + dy / length * player.speed * dt,
            22,
            H - 24
        );

        invincible = Math.max(0, invincible - dt);

        backgroundStars.forEach(star => {

            star.y += star.speed * dt;

            if (star.y > H) {

                star.y = 0;
                star.x = Math.random() * W;

            }

        });

        spawnClock += dt;
        starClock += dt;

        const spawnInterval =
            Math.max(0.3, 0.85 - elapsed * 0.006);

        if (spawnClock >= spawnInterval) {

            spawnClock = 0;
            spawnAsteroid();

        }

        if (starClock >= 1.3) {

            starClock = 0;
            spawnCollectible();

        }

        asteroids = asteroids.filter(asteroid => {

            asteroid.y += asteroid.speed * dt;

            if (
                invincible <= 0 &&
                collides(
                    asteroid,
                    asteroid.radius + 9
                )
            ) {

                lives--;

                invincible = 1.5;

                beep(110, 0.2);

                updateGameStats();

                return false;

            }

            return asteroid.y < H + 40;

        });

        collectibles = collectibles.filter(star => {

            star.y += star.speed * dt;

            if (collides(star, 23)) {

                gameScore += 25;

                beep(880, 0.08);

                updateGameStats();

                return false;

            }

            return star.y < H + 20;

        });

        if (lives <= 0) {

            endGame();

        }

    }

    function gameLoop(timestamp) {

        if (
            !gameRunning ||
            gamePaused ||
            !active ||
            !gameDialog.open
        ) {
            return;
        }

        const dt = lastTime
            ? Math.min((timestamp - lastTime) / 1000, 0.04)
            : 0;

        lastTime = timestamp;

        updateGame(dt);

        if (!gameRunning) return;

        drawGame();

        gameFrame =
            requestAnimationFrame(gameLoop);

    }

    function stopGame() {

        gameRunning = false;
        gamePaused = false;
        dragging = false;

        movement.clear();

        if (gameFrame !== null) {

            cancelAnimationFrame(gameFrame);

        }

        gameFrame = null;

        $("arcade-game-pause").textContent = "Pause";

    }

    function startGame() {

        if (!active || !ctx) return;

        stopGame();

        gameScore = 0;
        lives = 3;

        elapsed = 0;
        spawnClock = 0;
        starClock = 0;
        lastTime = 0;
        invincible = 0;

        asteroids = [];
        collectibles = [];

        player.x = W / 2;
        player.y = H - 55;

        gameRunning = true;
        gamePaused = false;

        $("arcade-game-status").textContent =
            "COLLECT STARS. AVOID ASTEROIDS.";

        $("arcade-game-start").textContent =
            "Restart game";

        updateGameStats();

        successSound();

        gameFrame =
            requestAnimationFrame(gameLoop);

    }

    function endGame() {

        stopGame();

        if (gameScore > bestScore) {

            bestScore = gameScore;

            try {

                localStorage.setItem(
                    "rebecca-star-runner-best",
                    String(bestScore)
                );

            } catch {
                // High score remains available this session.
            }

        }

        updateGameStats();

        drawGame();

        drawMessage(
            "GAME OVER",
            "FINAL SCORE: " + gameScore
        );

        $("arcade-game-status").textContent =
            "GAME OVER — SCORE " + gameScore;

        $("arcade-game-start").textContent =
            "Play again";

        if (gameScore > 0) {

            addPoints(
                gameScore,
                "STAR RUNNER SCORE"
            );

        }

    }

    function pauseGame() {

        if (!gameRunning) return;

        gamePaused = !gamePaused;

        movement.clear();

        if (gamePaused) {

            cancelAnimationFrame(gameFrame);

            drawGame();

            drawMessage(
                "PAUSED",
                "PRESS RESUME TO CONTINUE"
            );

            $("arcade-game-pause").textContent =
                "Resume";

            $("arcade-game-status").textContent =
                "GAME PAUSED";

        } else {

            lastTime = 0;

            $("arcade-game-pause").textContent =
                "Pause";

            $("arcade-game-status").textContent =
                "GAME RESUMED";

            gameFrame =
                requestAnimationFrame(gameLoop);

        }

    }

    /* ==========================================
       OPEN AND CLOSE MINI-GAME
       ========================================== */

    $("arcade-play").addEventListener("click", () => {

        if (!active) return;

        if (!ctx) {

            notify("GAME UNAVAILABLE IN THIS BROWSER");
            return;

        }

        stopGame();

        if (!gameDialog.open) {

            gameDialog.showModal();

        }

        $("arcade-game-start").textContent =
            "Start game";

        $("arcade-game-status").textContent =
            "READY PLAYER ONE";

        drawReady();

    });

    $("arcade-game-close").addEventListener(
        "click",
        () => gameDialog.close()
    );

    gameDialog.addEventListener(
        "close",
        stopGame
    );

    $("arcade-game-start").addEventListener(
        "click",
        startGame
    );

    $("arcade-game-pause").addEventListener(
        "click",
        pauseGame
    );

    /* ==========================================
       KEYBOARD CONTROLS
       ========================================== */

    const keyMap = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down",
        a: "left",
        d: "right",
        w: "up",
        s: "down"
    };

    document.addEventListener("keydown", event => {

        if (!active) return;

        if (
            event.target instanceof HTMLElement &&
            (
                event.target.matches(
                    "input, textarea, select"
                ) ||
                event.target.isContentEditable
            )
        ) {
            return;
        }

        if (!boot.hidden && event.key === "Escape") {

            finishBoot();
            return;

        }

        const key = event.key.length === 1
            ? event.key.toLowerCase()
            : event.key;

        if (gameDialog.open) {

            if (keyMap[key]) {

                event.preventDefault();

                if (gameRunning && !gamePaused) {

                    movement.add(keyMap[key]);

                }

            }

            if (key === "p" && !event.repeat) {

                pauseGame();

            }

            return;

        }

        if (!event.repeat && boot.hidden) {

            if (
                secretDialog.open &&
                konamiCode.includes(key)
            ) {

                event.preventDefault();

            }

            checkCode(key);

        }

    });

    document.addEventListener("keyup", event => {

        const key = event.key.length === 1
            ? event.key.toLowerCase()
            : event.key;

        if (keyMap[key]) {

            movement.delete(keyMap[key]);

        }

    });

    /* ==========================================
       MOBILE GAME CONTROLS
       ========================================== */

    document.querySelectorAll("[data-move]").forEach(
        button => {

            const direction = button.dataset.move;

            button.addEventListener(
                "pointerdown",
                event => {

                    event.preventDefault();

                    if (
                        !gameRunning ||
                        gamePaused
                    ) return;

                    movement.add(direction);

                    try {

                        button.setPointerCapture(
                            event.pointerId
                        );

                    } catch {}

                }
            );

            function release() {

                movement.delete(direction);

            }

            button.addEventListener(
                "pointerup",
                release
            );

            button.addEventListener(
                "pointercancel",
                release
            );

            button.addEventListener(
                "lostpointercapture",
                release
            );

        }
    );

    function moveShipToPointer(event) {

        if (!gameRunning || gamePaused) return;

        const rect = canvas.getBoundingClientRect();

        player.x = clamp(
            (event.clientX - rect.left) /
                rect.width * W,
            18,
            W - 18
        );

        player.y = clamp(
            (event.clientY - rect.top) /
                rect.height * H,
            22,
            H - 24
        );

    }

    canvas.addEventListener("pointerdown", event => {

        if (!gameRunning || gamePaused) return;

        dragging = true;

        try {

            canvas.setPointerCapture(event.pointerId);

        } catch {}

        moveShipToPointer(event);

    });

    canvas.addEventListener("pointermove", event => {

        if (dragging) {

            moveShipToPointer(event);

        }

    });

    function releaseDrag() {

        dragging = false;

    }

    canvas.addEventListener(
        "pointerup",
        releaseDrag
    );

    canvas.addEventListener(
        "pointercancel",
        releaseDrag
    );

    canvas.addEventListener(
        "lostpointercapture",
        releaseDrag
    );

    /* Pause if the player switches browser tabs */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.hidden &&
                gameRunning &&
                !gamePaused
            ) {

                pauseGame();

            }

        }
    );

    window.addEventListener("blur", () => {

        movement.clear();
        dragging = false;

        if (gameRunning && !gamePaused) {

            pauseGame();

        }

    });

    /* ==========================================
       ENTER AND EXIT ARCADE MODE
       ========================================== */

    function enterArcade() {

        if (active) return;

        active = true;

        updateScore();

        if (unlocked) {

            root.classList.add(
                "arcade-unlocked"
            );

        }

        startBoot();
        startExploration();

    }

    function exitArcade() {

        active = false;

        bootTimers.forEach(clearTimeout);
        bootTimers = [];

        clearTimeout(toastTimer);

        boot.hidden = true;
        toast.hidden = true;

        if (observer) {

            observer.disconnect();

        }

        if (gameDialog.open) {

            gameDialog.close();

        }

        if (secretDialog.open) {

            secretDialog.close();

        }

        stopGame();

        root.classList.remove(
            "arcade-unlocked"
        );

        document.querySelectorAll(".arcade-enter")
            .forEach(section => {

                section.classList.remove(
                    "arcade-enter"
                );

            });

        if (audioContext) {

            audioContext.suspend().catch(() => {});

        }

        arcadeButton.focus({
            preventScroll: true
        });

    }

    $("arcade-exit").addEventListener("click", () => {

        if (root.classList.contains("arcade")) {

            arcadeButton.click();

        }

    });

    /* Watch existing About Me arcade toggle.
       This avoids replacing about.js. */

    const modeObserver = new MutationObserver(() => {

        const shouldBeActive =
            root.classList.contains("arcade");

        if (shouldBeActive && !active) {

            enterArcade();

        } else if (!shouldBeActive && active) {

            exitArcade();

        }

    });

    modeObserver.observe(root, {
        attributes: true,
        attributeFilter: ["class"]
    });

    /* Optional retro click sound */

    document.addEventListener("click", event => {

        if (!active || !soundEnabled) return;

        if (!(event.target instanceof Element)) return;

        const interactive = event.target.closest(
            "button, summary, a"
        );

        if (interactive) {

            beep(330, 0.045, 0.015);

        }

    });

    /* Initial state */

    if (root.classList.contains("arcade")) {

        enterArcade();

    }

});
