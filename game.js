// Image loading
const gameImages = {
  mokadel: new Image(),
  molandak: new Image(),
  lyrafee: new Image(),
  chog: new Image(),
  bomb: new Image(),
};

// Load fruit images
gameImages.mokadel.src =
  "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/1aa6e28d-994e-4ec3-8394-d5da0100256e/mokadel%201-liXxIanUi85DwjX5Vch3f4jrnBxujr.png?m78D";
gameImages.molandak.src =
  "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/1aa6e28d-994e-4ec3-8394-d5da0100256e/molandak-removebg-preview-xWW7sSxhY0KrH8DUr7Tch5II1ZwoMx.png?sCmV";
gameImages.lyrafee.src =
  "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/1aa6e28d-994e-4ec3-8394-d5da0100256e/lyrafee%20baru-XNDAoILn5jUO6zRxubfwCRcG38i7MW.webp?Kjow";
gameImages.chog.src =
  "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/1aa6e28d-994e-4ec3-8394-d5da0100256e/chog-removebg-preview-ZWehdEr3eybMeKuhjdDI4ROcoeRHpK.png?Ikkw";
gameImages.bomb.src =
  "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/1aa6e28d-994e-4ec3-8394-d5da0100256e/bom_bom-removebg-preview-rlMxjkKdXmwIXGdFK75ZX0OdYG7BTt.png?P6YE";

// Set crossOrigin to avoid CORS issues
Object.values(gameImages).forEach((img) => {
  img.crossOrigin = "anonymous";
});

// Game classes
class Fruit {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = this.getRadius();
    this.velocityX = Math.random() * 4 - 2;
    this.velocityY = -(12 + Math.random() * 8);
    this.gravity = 0.4;
    this.rotation = 0;
    this.rotationSpeed = Math.random() * 0.2 - 0.1;
    this.sliced = false;
    this.sliceTime = 0;
    this.points = this.getPoints();
    this.halfOffset = 0;
    this.image = gameImages[type];
  }

  getRadius() {
    switch (this.type) {
      case "lyrafee":
        return 45;
      case "chog":
        return 35;
      case "molandak":
        return 40;
      default:
        return 40;
    }
  }

  getPoints() {
    switch (this.type) {
      case "chog":
        return 25;
      case "lyrafee":
        return 15;
      default:
        return 10;
    }
  }

  update() {
    this.x += this.velocityX;
    this.y += this.velocityY;
    this.velocityY += this.gravity;
    this.rotation += this.rotationSpeed;

    if (this.sliced) {
      this.sliceTime++;
      this.halfOffset += 0.5;
    }
  }

  draw(ctx) {
    ctx.save();

    if (!this.sliced) {
      // Draw whole fruit
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);

      if (this.image && this.image.complete) {
        // Draw the fruit image
        const size = this.radius * 2;
        ctx.drawImage(this.image, -size / 2, -size / 2, size, size);
      } else {
        // Fallback to colored circle if image not loaded
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.getFallbackColor();
        ctx.fill();
      }
    } else {
      // Draw sliced halves
      this.drawSlicedHalf(ctx, -this.halfOffset, 0);
      this.drawSlicedHalf(ctx, this.halfOffset, Math.PI);
    }

    ctx.restore();
  }

  getFallbackColor() {
    switch (this.type) {
      case "mokadel":
        return "#e53e3e";
      case "molandak":
        return "#ecc94b";
      case "lyrafee":
        return "#38a169";
      case "chog":
        return "#805ad5";
      default:
        return "#e53e3e";
    }
  }

  drawSlicedHalf(ctx, offsetX, rotation) {
    ctx.save();
    ctx.translate(this.x + offsetX, this.y);
    ctx.rotate(this.rotation + rotation);

    if (this.image && this.image.complete) {
      // Create a clipping mask for half the image
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI);
      ctx.clip();

      // Draw the fruit image
      const size = this.radius * 2;
      ctx.drawImage(this.image, -size / 2, -size / 2, size, size);

      // Draw slice line
      ctx.beginPath();
      ctx.moveTo(-this.radius, 0);
      ctx.lineTo(this.radius, 0);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      // Fallback to colored half circle
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI);
      ctx.fillStyle = this.getFallbackColor();
      ctx.fill();

      // Slice line
      ctx.beginPath();
      ctx.moveTo(-this.radius, 0);
      ctx.lineTo(this.radius, 0);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  slice() {
    if (!this.sliced) {
      this.sliced = true;
      return true;
    }
    return false;
  }

  isOffScreen(canvasHeight) {
    return this.y - this.radius > canvasHeight + 50;
  }
}

class Bomb {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 40;
    this.velocityX = Math.random() * 4 - 2;
    this.velocityY = -(10 + Math.random() * 6);
    this.gravity = 0.4;
    this.rotation = 0;
    this.rotationSpeed = Math.random() * 0.1 - 0.05;
    this.image = gameImages.bomb;
  }

  update() {
    this.x += this.velocityX;
    this.y += this.velocityY;
    this.velocityY += this.gravity;
    this.rotation += this.rotationSpeed;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    if (this.image && this.image.complete) {
      // Draw the bomb image
      const size = this.radius * 2;
      ctx.drawImage(this.image, -size / 2, -size / 2, size, size);
    } else {
      // Fallback to drawn bomb if image not loaded
      // Bomb body
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#1a1a1a";
      ctx.fill();

      // Bomb highlight
      ctx.beginPath();
      ctx.arc(-this.radius / 3, -this.radius / 3, this.radius / 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
      ctx.fill();

      // Fuse
      ctx.beginPath();
      ctx.moveTo(0, -this.radius);
      ctx.lineTo(0, -this.radius - 15);
      ctx.strokeStyle = "#8b4513";
      ctx.lineWidth = 4;
      ctx.stroke();

      // Fuse tip
      ctx.beginPath();
      ctx.arc(0, -this.radius - 15, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ff4500";
      ctx.fill();
    }

    ctx.restore();
  }

  isOffScreen(canvasHeight) {
    return this.y - this.radius > canvasHeight + 50;
  }
}

class Blade {
  constructor() {
    this.points = [];
    this.active = false;
    this.maxPoints = 15;
  }

  start(x, y) {
    this.active = true;
    this.points = [{ x, y, time: Date.now() }];
  }

  update(x, y) {
    if (this.active) {
      this.points.push({ x, y, time: Date.now() });

      // Remove old points
      const now = Date.now();
      this.points = this.points.filter((point) => now - point.time < 200);

      // Limit points
      if (this.points.length > this.maxPoints) {
        this.points.shift();
      }
    }
  }

  end() {
    this.active = false;
    // Fade out trail
    setTimeout(() => {
      this.points = [];
    }, 200);
  }

  draw(ctx) {
    if (this.points.length < 2) return;

    const now = Date.now();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Draw trail with fading effect
    for (let i = 1; i < this.points.length; i++) {
      const point = this.points[i];
      const prevPoint = this.points[i - 1];
      const age = now - point.time;
      const opacity = Math.max(0, 1 - age / 200);
      const width = 6 * opacity;

      ctx.beginPath();
      ctx.moveTo(prevPoint.x, prevPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.lineWidth = width;
      ctx.stroke();

      // Glow effect
      ctx.strokeStyle = `rgba(135, 206, 250, ${opacity * 0.5})`;
      ctx.lineWidth = width * 2;
      ctx.stroke();
    }
  }

  checkCollision(object) {
    if (!this.active || this.points.length < 2) return false;

    for (let i = 1; i < this.points.length; i++) {
      const p1 = this.points[i - 1];
      const p2 = this.points[i];
      const distance = this.distanceToLineSegment(p1.x, p1.y, p2.x, p2.y, object.x, object.y);

      if (distance < object.radius) {
        return true;
      }
    }
    return false;
  }

  distanceToLineSegment(x1, y1, x2, y2, x, y) {
    const A = x - x1;
    const B = y - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const len_sq = C * C + D * D;
    let param = -1;

    if (len_sq !== 0) {
      param = dot / len_sq;
    }

    let xx, yy;

    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }

    const dx = x - xx;
    const dy = y - yy;
    return Math.sqrt(dx * dx + dy * dy);
  }
}

// Game logic
document.addEventListener("DOMContentLoaded", () => {
  // DOM Elements
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const startScreen = document.getElementById("start-screen");
  const playButton = document.getElementById("play-button");
  const scoreDisplay = document.getElementById("score-display");
  const timerDisplay = document.getElementById("timer-display");
  const comboText = document.getElementById("combo-text");

  // Game state
  let gameState = "start"; // 'start', 'playing', 'gameOver'
  let score = 0;
  let fruits = [];
  let bombs = [];
  const blade = new Blade();
  let lastSpawnTime = 0;
  let spawnInterval = 1500;
  let difficulty = 1;
  let combo = 0;
  let comboTimer = null;
  let animationId;
  let isMuted = false;

  // Timer variables
  let gameTime = 60; // 60 seconds
  let timerInterval = null;

  // Format time as MM:SS
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  // Update timer display
  function updateTimer() {
    if (gameTime <= 0) {
      clearInterval(timerInterval);
      endGame();
      return;
    }

    gameTime--;
    timerDisplay.textContent = formatTime(gameTime);

    // Add warning class when time is running low
    if (gameTime <= 10) {
      timerDisplay.classList.add("timer-warning");
      // Play warning sound at 10 seconds
      if (gameTime === 10) {
        playSound(400, 0.3);
      }
    }
  }

  // Set canvas size
  function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Farcade SDK Integration
  function initializeFarcadeSDK() {
    try {
      // Handle play again requests
      window.FarcadeSDK.on("play_again", () => {
        resetGame();
        startGame();
      });

      // Handle mute/unmute
      window.FarcadeSDK.on("toggle_mute", (data) => {
        isMuted = data.isMuted;
      });

      // Signal that the game is ready to play
      window.FarcadeSDK.singlePlayer.actions.ready();
    } catch (error) {
      console.log("Farcade SDK not available:", error);
    }
  }

  // Sound effects
  function playSound(frequency, duration = 0.1) {
    if (isMuted) return;

    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.log("Audio not available");
    }
  }

  // Haptic feedback
  function triggerHapticFeedback() {
    try {
      window.FarcadeSDK.singlePlayer.actions.hapticFeedback();
    } catch (error) {
      // Fallback to browser vibration if available
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
    }
  }

  // Reset game state
  function resetGame() {
    gameState = "start";
    score = 0;
    fruits = [];
    bombs = [];
    difficulty = 1;
    combo = 0;
    spawnInterval = 1500;
    gameTime = 60;

    timerDisplay.textContent = formatTime(gameTime);
    timerDisplay.classList.remove("timer-warning");

    if (animationId) {
      cancelAnimationFrame(animationId);
    }

    if (comboTimer) {
      clearTimeout(comboTimer);
    }

    if (timerInterval) {
      clearInterval(timerInterval);
    }

    startScreen.classList.remove("hidden");
    comboText.classList.add("hidden");
  }

  // Game functions
  function startGame() {
    gameState = "playing";
    score = 0;
    fruits = [];
    bombs = [];
    difficulty = 1;
    combo = 0;
    spawnInterval = 1500;
    gameTime = 60;

    startScreen.classList.add("hidden");
    scoreDisplay.textContent = score;
    timerDisplay.textContent = formatTime(gameTime);
    timerDisplay.classList.remove("timer-warning");

    // Start the timer
    timerInterval = setInterval(updateTimer, 1000);

    // Trigger haptic feedback for game start
    triggerHapticFeedback();

    // Difficulty progression
    const difficultyInterval = setInterval(() => {
      if (gameState === "playing") {
        difficulty = Math.min(difficulty + 0.1, 2.5);
        spawnInterval = Math.max(800, 1500 / difficulty);
      } else {
        clearInterval(difficultyInterval);
      }
    }, 8000);

    gameLoop();
  }

  function endGame() {
    gameState = "gameOver";
    cancelAnimationFrame(animationId);

    if (timerInterval) {
      clearInterval(timerInterval);
    }

    // Trigger strong haptic feedback for game over
    triggerHapticFeedback();

    // Use Farcade SDK's game over screen instead of custom one
    try {
      window.FarcadeSDK.singlePlayer.actions.gameOver({
        score: score,
        // Optional: Add any additional game data
        metadata: {
          fruitsSliced: fruits.filter((f) => f.sliced).length,
          maxCombo: combo,
          timeRemaining: gameTime,
        },
      });
    } catch (error) {
      console.log("Farcade SDK not available for game over:", error);
      // Fallback: reset to start screen if SDK not available
      resetGame();
    }
  }

  function spawnObjects() {
    const now = Date.now();

    if (now - lastSpawnTime > spawnInterval) {
      const spawnCount = Math.floor(Math.random() * 2 * difficulty) + 1;

      for (let i = 0; i < spawnCount; i++) {
        const x = Math.random() * (canvas.width - 100) + 50;
        const isBomb = Math.random() < 0.08 * difficulty;

        if (isBomb) {
          bombs.push(new Bomb(x, canvas.height + 50));
        } else {
          const fruitTypes = ["mokadel", "molandak", "lyrafee", "chog"];
          const type = fruitTypes[Math.floor(Math.random() * fruitTypes.length)];
          fruits.push(new Fruit(x, canvas.height + 50, type));
        }
      }

      lastSpawnTime = now;
    }
  }

  function updateObjects() {
    // Update fruits
    for (let i = fruits.length - 1; i >= 0; i--) {
      fruits[i].update();

      if (!fruits[i].sliced && blade.checkCollision(fruits[i])) {
        if (fruits[i].slice()) {
          // Haptic feedback for fruit slice
          triggerHapticFeedback();

          playSound(800, 0.1);
          score += fruits[i].points;
          scoreDisplay.textContent = score;

          combo++;
          if (comboTimer) clearTimeout(comboTimer);
          comboTimer = setTimeout(() => {
            combo = 0;
          }, 1000);

          if (combo >= 3) {
            score += 50;
            scoreDisplay.textContent = score;
            comboText.classList.remove("hidden");
            playSound(1200, 0.2);

            // Extra haptic feedback for combo
            triggerHapticFeedback();

            setTimeout(() => comboText.classList.add("hidden"), 1500);
          }
        }
      }

      if (fruits[i].isOffScreen(canvas.height)) {
        fruits.splice(i, 1);
      }
    }

    // Update bombs
    for (let i = bombs.length - 1; i >= 0; i--) {
      bombs[i].update();

      if (blade.checkCollision(bombs[i])) {
        playSound(200, 0.5);
        endGame();
        return;
      }

      if (bombs[i].isOffScreen(canvas.height)) {
        bombs.splice(i, 1);
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    fruits.forEach((fruit) => fruit.draw(ctx));
    bombs.forEach((bomb) => bomb.draw(ctx));
    blade.draw(ctx);
  }

  function gameLoop() {
    if (gameState !== "playing") return;

    spawnObjects();
    updateObjects();
    draw();

    animationId = requestAnimationFrame(gameLoop);
  }

  // Event listeners
  playButton.addEventListener("click", startGame);

  function getCanvasCoordinates(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  // Mouse events
  canvas.addEventListener("mousedown", (e) => {
    if (gameState === "playing") {
      const coords = getCanvasCoordinates(e);
      blade.start(coords.x, coords.y);
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    if (gameState === "playing") {
      const coords = getCanvasCoordinates(e);
      blade.update(coords.x, coords.y);
    }
  });

  canvas.addEventListener("mouseup", () => {
    if (gameState === "playing") {
      blade.end();
    }
  });

  canvas.addEventListener("mouseleave", () => {
    if (gameState === "playing") {
      blade.end();
    }
  });

  // Touch events
  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if (gameState === "playing") {
      const coords = getCanvasCoordinates(e);
      blade.start(coords.x, coords.y);
    }
  });

  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (gameState === "playing") {
      const coords = getCanvasCoordinates(e);
      blade.update(coords.x, coords.y);
    }
  });

  canvas.addEventListener("touchend", (e) => {
    e.preventDefault();
    if (gameState === "playing") {
      blade.end();
    }
  });

  // Initialize the game
  setTimeout(() => {
    initializeFarcadeSDK();
  }, 100);
});
