(() => {
  const $ = id => document.getElementById(id);
  const canvas = $("game");
  const ctx = canvas.getContext("2d");
  const rainbow = [
    { color: "#ff3030", points: 10 }, { color: "#ff922e", points: 15 },
    { color: "#ffe936", points: 20 }, { color: "#30ff75", points: 25 },
    { color: "#309bff", points: 30 }, { color: "#6941d9", points: 40 },
    { color: "#d65cff", points: 50 }
  ];
  const modes = {
    easy: { speed: .65, spawn: 105, collectible: 320 },
    normal: { speed: 1, spawn: 65, collectible: 250 },
    hard: { speed: 2.1, spawn: 40, collectible: 210 },
    impossible: { speed: 5, spawn: 18, collectible: 170 }
  };

  let player, blocks = [], score = 0, catches = 0;
  let running = false, gameOver = true, paused = false;
  let keys = {}, spawnTimer = 0, greenTimer = 0, currentMode = "normal";
  let animationId = null, lastTime = 0;
  const cheats = { noclip: false, god: false, slow: false, magnet: false };
  let touchLeft = false, touchRight = false;

  function setMessage(text) { $("message").textContent = text; }

  function startGame() {
    if (!window.asdga?.user) {
      setMessage("Sign in first to play and submit an online score.");
      return;
    }
    if (animationId !== null) cancelAnimationFrame(animationId);
    currentMode = $("mode").value;
    Object.keys(cheats).forEach(key => cheats[key] = false);
    document.querySelectorAll("[data-cheat]").forEach(button => {
      button.textContent = `${button.dataset.cheat.toUpperCase()}: OFF`;
    });
    player = { x: 175, y: 440, w: 50, h: 30, speed: 7 };
    blocks = []; score = 0; catches = 0; spawnTimer = 0; greenTimer = 0;
    keys = {}; running = true; gameOver = false; paused = false; lastTime = 0;
    $("score").textContent = "Score: 0";
    $("catches").textContent = "Collected: 0";
    $("modeDisplay").textContent = `Mode: ${currentMode.toUpperCase()}`;
    setMessage("Good luck.");
    loop();
  }

  function spawnRed() {
    blocks.push({
      x: Math.random() * 370, y: -35, size: 30,
      speed: (3 + Math.random() * 2) * modes[currentMode].speed,
      type: "danger"
    });
  }

  function spawnCollectible() {
    const item = rainbow[Math.floor(Math.random() * rainbow.length)];
    const x = Math.random() * 360;
    blocks.push({ x, y: -110, size: 30, speed: 6.3 * modes[currentMode].speed, type: "danger" });
    blocks.push({ x, y: -35, size: 30, speed: 5 * modes[currentMode].speed,
      type: "collectible", colour: item.color, points: item.points });
  }

  function collision(a, b) {
    return a.x < b.x + b.size && a.x + a.w > b.x &&
      a.y < b.y + b.size && a.y + a.h > b.y;
  }

  async function endGame() {
    if (gameOver) return;
    gameOver = true; running = false;
    ctx.fillStyle = "#fff"; ctx.textAlign = "center";
    ctx.font = "35px Arial"; ctx.fillText("GAME OVER", 200, 210);
    ctx.font = "20px Arial"; ctx.fillText(`Score: ${score}`, 200, 255);
    ctx.fillText(`Collected: ${catches}`, 200, 290);
    ctx.fillText("Press START GAME to retry", 200, 340);
    ctx.textAlign = "start";
    try {
      await window.asdga.submitScore(score, currentMode, $("anonymous").checked);
      setMessage("Score submitted to the global leaderboard.");
    } catch (error) {
      setMessage(error.message || "Score couldn't be submitted.");
    }
  }

  function loop(timestamp = 0) {
    if (!running) return;
    animationId = requestAnimationFrame(loop);
    if (paused) return;
    const delta = lastTime ? Math.min((timestamp - lastTime) / 16.67, 2) : 1;
    lastTime = timestamp;
    ctx.clearRect(0, 0, 400, 500);
    const settings = modes[currentMode];

    if (keys.arrowleft || keys.a || touchLeft) player.x -= player.speed * delta;
    if (keys.arrowright || keys.d || touchRight) player.x += player.speed * delta;
    player.x = Math.max(0, Math.min(350, player.x));
    ctx.fillStyle = "#36e0ff";
    ctx.fillRect(player.x, player.y, player.w, player.h);

    spawnTimer += delta;
    if (spawnTimer >= settings.spawn) { spawnRed(); spawnTimer = 0; }
    greenTimer += delta;
    if (greenTimer >= settings.collectible) { spawnCollectible(); greenTimer = 0; }

    for (let i = blocks.length - 1; i >= 0; i--) {
      const b = blocks[i];
      const movement = cheats.slow ? .2 : 1;
      if (cheats.magnet && b.type === "collectible") {
        const targetX = player.x + player.w / 2 - b.size / 2;
        const targetY = player.y + player.h / 2 - b.size / 2;
        const dx = targetX - b.x, dy = targetY - b.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0) {
          const pull = 7 * delta;
          b.x += dx / distance * Math.min(pull, distance);
          b.y += dy / distance * Math.min(pull, distance);
        }
      } else {
        b.y += b.speed * movement * delta;
      }
      ctx.fillStyle = b.type === "danger" ? "#ff304b" : b.colour;
      ctx.fillRect(b.x, b.y, b.size, b.size);

      if (collision(player, b)) {
        if (b.type === "danger") {
          if (!cheats.noclip && !cheats.god) { endGame(); break; }
        } else {
          score += b.points; catches++;
          $("score").textContent = `Score: ${score}`;
          $("catches").textContent = `Collected: ${catches}`;
          blocks.splice(i, 1);
          continue;
        }
      }
      if (b.y > 500) {
        if (b.type === "danger") score++;
        blocks.splice(i, 1);
        $("score").textContent = `Score: ${score}`;
      }
    }
  }

  function toggleCheat(type, button) {
    if (window.asdga?.profile?.role !== "admin") return;
    cheats[type] = !cheats[type];
    button.textContent = `${type.toUpperCase()}: ${cheats[type] ? "ON" : "OFF"}`;
  }

  $("startButton").addEventListener("click", startGame);
  document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
    if (e.key.startsWith("Arrow")) e.preventDefault();
  });
  document.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

  document.querySelectorAll("[data-cheat]").forEach(button => {
    button.addEventListener("click", () => toggleCheat(button.dataset.cheat, button));
  });
  $("clearBlocks").addEventListener("click", () => {
    if (window.asdga?.profile?.role === "admin") blocks = [];
  });
  $("boostScore").addEventListener("click", () => {
    if (window.asdga?.profile?.role !== "admin") return;
    score += 1000; $("score").textContent = `Score: ${score}`;
  });
  $("pauseButton").addEventListener("click", () => {
    if (window.asdga?.profile?.role === "admin") paused = !paused;
  });

  function bindHold(id, setter) {
    const button = $(id);
    button.addEventListener("pointerdown", e => { e.preventDefault(); setter(true); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(event =>
      button.addEventListener(event, () => setter(false)));
  }
  bindHold("leftButton", value => touchLeft = value);
  bindHold("rightButton", value => touchRight = value);
})();
