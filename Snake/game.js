(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const highscoreEl = document.getElementById('highscore');

  // Nokia LCD colors
  const BG = '#7b8f4e';
  const FG = '#2b3a1a';

  // Grid settings
  const COLS = 20;
  const ROWS = 20;
  const CELL = canvas.width / COLS;

  // Game state
  let snake, dir, nextDir, food, score, highscore, speed, gameLoop, state;
  let blinkOn = true;
  let blinkTimer = null;
  let demoSnake = [];
  let demoDir = { x: 1, y: 0 };
  let demoTimer = null;

  highscore = parseInt(localStorage.getItem('snakeHi') || '0', 10);
  highscoreEl.textContent = highscore;

  // ── Pixel font: 5x5 bitmaps for each letter ──
  const FONT = {
    S: [
      [0,1,1,1,0],
      [1,0,0,0,0],
      [0,1,1,1,0],
      [0,0,0,0,1],
      [0,1,1,1,0],
    ],
    N: [
      [1,0,0,0,1],
      [1,1,0,0,1],
      [1,0,1,0,1],
      [1,0,0,1,1],
      [1,0,0,0,1],
    ],
    A: [
      [0,1,1,1,0],
      [1,0,0,0,1],
      [1,1,1,1,1],
      [1,0,0,0,1],
      [1,0,0,0,1],
    ],
    K: [
      [1,0,0,1,0],
      [1,0,1,0,0],
      [1,1,0,0,0],
      [1,0,1,0,0],
      [1,0,0,1,0],
    ],
    E: [
      [1,1,1,1,0],
      [1,0,0,0,0],
      [1,1,1,0,0],
      [1,0,0,0,0],
      [1,1,1,1,0],
    ],
    I: [
      [1,1,1],
      [0,1,0],
      [0,1,0],
      [0,1,0],
      [1,1,1],
    ],
    G: [
      [0,1,1,1,0],
      [1,0,0,0,0],
      [1,0,1,1,1],
      [1,0,0,0,1],
      [0,1,1,1,0],
    ],
    M: [
      [1,0,0,0,1],
      [1,1,0,1,1],
      [1,0,1,0,1],
      [1,0,0,0,1],
      [1,0,0,0,1],
    ],
    O: [
      [0,1,1,1,0],
      [1,0,0,0,1],
      [1,0,0,0,1],
      [1,0,0,0,1],
      [0,1,1,1,0],
    ],
    V: [
      [1,0,0,0,1],
      [1,0,0,0,1],
      [1,0,0,0,1],
      [0,1,0,1,0],
      [0,0,1,0,0],
    ],
    R: [
      [1,1,1,1,0],
      [1,0,0,0,1],
      [1,1,1,1,0],
      [1,0,1,0,0],
      [1,0,0,1,0],
    ],
    P: [
      [1,1,1,1,0],
      [1,0,0,0,1],
      [1,1,1,1,0],
      [1,0,0,0,0],
      [1,0,0,0,0],
    ],
    T: [
      [1,1,1,1,1],
      [0,0,1,0,0],
      [0,0,1,0,0],
      [0,0,1,0,0],
      [0,0,1,0,0],
    ],
    Y: [
      [1,0,0,0,1],
      [0,1,0,1,0],
      [0,0,1,0,0],
      [0,0,1,0,0],
      [0,0,1,0,0],
    ],
    C: [
      [0,1,1,1,0],
      [1,0,0,0,0],
      [1,0,0,0,0],
      [1,0,0,0,0],
      [0,1,1,1,0],
    ],
    ':': [
      [0],
      [1],
      [0],
      [1],
      [0],
    ],
    ' ': [
      [0,0,0],
      [0,0,0],
      [0,0,0],
      [0,0,0],
      [0,0,0],
    ],
    '0': [
      [0,1,1,1,0],
      [1,0,0,0,1],
      [1,0,0,0,1],
      [1,0,0,0,1],
      [0,1,1,1,0],
    ],
    '1': [
      [0,1,0],
      [1,1,0],
      [0,1,0],
      [0,1,0],
      [1,1,1],
    ],
    '2': [
      [0,1,1,1,0],
      [1,0,0,0,1],
      [0,0,1,1,0],
      [0,1,0,0,0],
      [1,1,1,1,1],
    ],
    '3': [
      [1,1,1,1,0],
      [0,0,0,0,1],
      [0,1,1,1,0],
      [0,0,0,0,1],
      [1,1,1,1,0],
    ],
    '4': [
      [1,0,0,1,0],
      [1,0,0,1,0],
      [1,1,1,1,1],
      [0,0,0,1,0],
      [0,0,0,1,0],
    ],
    '5': [
      [1,1,1,1,1],
      [1,0,0,0,0],
      [1,1,1,1,0],
      [0,0,0,0,1],
      [1,1,1,1,0],
    ],
    '6': [
      [0,1,1,1,0],
      [1,0,0,0,0],
      [1,1,1,1,0],
      [1,0,0,0,1],
      [0,1,1,1,0],
    ],
    '7': [
      [1,1,1,1,1],
      [0,0,0,1,0],
      [0,0,1,0,0],
      [0,1,0,0,0],
      [0,1,0,0,0],
    ],
    '8': [
      [0,1,1,1,0],
      [1,0,0,0,1],
      [0,1,1,1,0],
      [1,0,0,0,1],
      [0,1,1,1,0],
    ],
    '9': [
      [0,1,1,1,0],
      [1,0,0,0,1],
      [0,1,1,1,1],
      [0,0,0,0,1],
      [0,1,1,1,0],
    ],
  };

  // Draw a text string using pixel font at (px, py) with given pixel size
  function drawPixelText(text, px, py, size) {
    let cx = px;
    for (const ch of text) {
      const glyph = FONT[ch.toUpperCase()] || FONT[' '];
      for (let row = 0; row < glyph.length; row++) {
        for (let col = 0; col < glyph[row].length; col++) {
          if (glyph[row][col]) {
            ctx.fillRect(cx + col * size, py + row * size, size, size);
          }
        }
      }
      cx += (glyph[0].length + 1) * size;
    }
  }

  // Measure text width in pixels
  function measurePixelText(text, size) {
    let w = 0;
    for (const ch of text) {
      const glyph = FONT[ch.toUpperCase()] || FONT[' '];
      w += (glyph[0].length + 1) * size;
    }
    return w - size; // remove trailing gap
  }

  // ── Demo snake for the start screen ──
  function initDemoSnake() {
    demoSnake = [];
    const startX = 3;
    const startY = 12;
    for (let i = 0; i < 8; i++) {
      demoSnake.push({ x: startX - i, y: startY });
    }
    demoDir = { x: 1, y: 0 };
  }

  function stepDemoSnake() {
    const head = demoSnake[0];
    let nx = head.x + demoDir.x;
    let ny = head.y + demoDir.y;

    // Bounce off walls (inside the border)
    if (nx <= 0 || nx >= COLS - 1 || ny <= 0 || ny >= ROWS - 1) {
      // Pick a new direction that doesn't reverse or go out of bounds
      const dirs = [
        { x: 1, y: 0 }, { x: -1, y: 0 },
        { x: 0, y: 1 }, { x: 0, y: -1 },
      ].filter(d => {
        // Not reverse
        if (d.x === -demoDir.x && d.y === -demoDir.y) return false;
        const tx = head.x + d.x;
        const ty = head.y + d.y;
        return tx > 0 && tx < COLS - 1 && ty > 0 && ty < ROWS - 1;
      });
      if (dirs.length > 0) {
        demoDir = dirs[Math.floor(Math.random() * dirs.length)];
      }
      nx = head.x + demoDir.x;
      ny = head.y + demoDir.y;
    }

    // Occasionally change direction for organic movement
    if (Math.random() < 0.15) {
      const turns = [];
      if (demoDir.x !== 0) {
        turns.push({ x: 0, y: 1 }, { x: 0, y: -1 });
      } else {
        turns.push({ x: 1, y: 0 }, { x: -1, y: 0 });
      }
      const valid = turns.filter(d => {
        const tx = head.x + d.x;
        const ty = head.y + d.y;
        return tx > 0 && tx < COLS - 1 && ty > 0 && ty < ROWS - 1;
      });
      if (valid.length > 0) {
        demoDir = valid[Math.floor(Math.random() * valid.length)];
        nx = head.x + demoDir.x;
        ny = head.y + demoDir.y;
      }
    }

    demoSnake.unshift({ x: nx, y: ny });
    demoSnake.pop();
  }

  // ── Drawing helpers ──
  function drawCell(x, y) {
    const gap = 1;
    ctx.fillRect(x * CELL + gap, y * CELL + gap, CELL - gap * 2, CELL - gap * 2);
  }

  function drawBorder() {
    ctx.fillStyle = FG;
    for (let i = 0; i < COLS; i++) {
      drawCell(i, 0);
      drawCell(i, ROWS - 1);
    }
    for (let i = 1; i < ROWS - 1; i++) {
      drawCell(0, i);
      drawCell(COLS - 1, i);
    }
  }

  // ── Start screen ──
  function drawStartScreen() {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawBorder();

    // Draw demo snake
    ctx.fillStyle = FG;
    demoSnake.forEach(seg => drawCell(seg.x, seg.y));

    // Title: "SNAKE" in large pixel font
    ctx.fillStyle = FG;
    const titleSize = 4;
    const titleText = 'SNAKE';
    const titleW = measurePixelText(titleText, titleSize);
    drawPixelText(titleText, (canvas.width - titleW) / 2, 36, titleSize);

    // Subtitle: "II"
    const subSize = 3;
    const subText = 'II';
    const subW = measurePixelText(subText, subSize);
    drawPixelText(subText, (canvas.width - subW) / 2, 66, subSize);

    // Blinking "PRESS ANY KEY" text
    if (blinkOn) {
      const promptSize = 2;
      const promptText = 'PRESS ANY KEY';
      const promptW = measurePixelText(promptText, promptSize);
      drawPixelText(promptText, (canvas.width - promptW) / 2, 230, promptSize);
    }
  }

  function startMenuLoop() {
    state = 'menu';
    initDemoSnake();
    blinkOn = true;

    blinkTimer = setInterval(() => {
      blinkOn = !blinkOn;
    }, 500);

    demoTimer = setInterval(() => {
      stepDemoSnake();
      drawStartScreen();
    }, 120);

    drawStartScreen();
  }

  function stopMenuLoop() {
    clearInterval(blinkTimer);
    clearInterval(demoTimer);
    blinkTimer = null;
    demoTimer = null;
  }

  // ── Game over screen ──
  function drawGameOverScreen() {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawBorder();

    ctx.fillStyle = FG;

    // "GAME" text
    const s1 = 3;
    const t1 = 'GAME';
    const w1 = measurePixelText(t1, s1);
    drawPixelText(t1, (canvas.width - w1) / 2, 50, s1);

    // "OVER" text
    const t2 = 'OVER';
    const w2 = measurePixelText(t2, s1);
    drawPixelText(t2, (canvas.width - w2) / 2, 74, s1);

    // Score
    const s2 = 2;
    const scoreText = 'SCORE:' + score;
    const sw = measurePixelText(scoreText, s2);
    drawPixelText(scoreText, (canvas.width - sw) / 2, 120, s2);

    // High score
    const hiText = 'BEST:' + highscore;
    const hw = measurePixelText(hiText, s2);
    drawPixelText(hiText, (canvas.width - hw) / 2, 144, s2);

    // Blinking retry prompt
    if (blinkOn) {
      const promptSize = 2;
      const promptText = 'PRESS ANY KEY';
      const promptW = measurePixelText(promptText, promptSize);
      drawPixelText(promptText, (canvas.width - promptW) / 2, 230, promptSize);
    }
  }

  function startGameOverLoop() {
    blinkOn = true;
    blinkTimer = setInterval(() => {
      blinkOn = !blinkOn;
      drawGameOverScreen();
    }, 500);
    drawGameOverScreen();
  }

  function stopGameOverLoop() {
    clearInterval(blinkTimer);
    blinkTimer = null;
  }

  // ── Gameplay ──
  function init() {
    const midX = Math.floor(COLS / 2);
    const midY = Math.floor(ROWS / 2);
    snake = [
      { x: midX, y: midY },
      { x: midX - 1, y: midY },
      { x: midX - 2, y: midY },
    ];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    speed = 140;
    scoreEl.textContent = score;
    placeFood();
  }

  function placeFood() {
    let pos;
    do {
      pos = {
        x: 1 + Math.floor(Math.random() * (COLS - 2)),
        y: 1 + Math.floor(Math.random() * (ROWS - 2)),
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  function drawGame() {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawBorder();

    // Food
    ctx.fillStyle = FG;
    const fx = food.x * CELL + CELL / 2;
    const fy = food.y * CELL + CELL / 2;
    const fs = CELL * 0.35;
    ctx.fillRect(fx - fs, fy - fs, fs * 2, fs * 2);

    // Snake
    ctx.fillStyle = FG;
    snake.forEach(seg => drawCell(seg.x, seg.y));
  }

  function update() {
    dir = { ...nextDir };

    const head = {
      x: snake[0].x + dir.x,
      y: snake[0].y + dir.y,
    };

    if (head.x <= 0 || head.x >= COLS - 1 || head.y <= 0 || head.y >= ROWS - 1) {
      gameOver();
      return;
    }

    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      scoreEl.textContent = score;
      placeFood();

      if (score % 50 === 0 && speed > 60) {
        speed -= 10;
        clearInterval(gameLoop);
        gameLoop = setInterval(tick, speed);
      }
    } else {
      snake.pop();
    }
  }

  function tick() {
    update();
    if (state === 'playing') {
      drawGame();
    }
  }

  function startGame() {
    stopMenuLoop();
    stopGameOverLoop();
    init();
    state = 'playing';
    drawGame();
    gameLoop = setInterval(tick, speed);
  }

  function gameOver() {
    state = 'over';
    clearInterval(gameLoop);

    if (score > highscore) {
      highscore = score;
      localStorage.setItem('snakeHi', highscore);
      highscoreEl.textContent = highscore;
    }

    startGameOverLoop();
  }

  // ── Input ──
  function setDirection(dx, dy) {
    if (dir.x === -dx && dir.y === -dy) return;
    nextDir = { x: dx, y: dy };
  }

  function handleInput(action) {
    if (state !== 'playing') {
      startGame();
      return;
    }
    switch (action) {
      case 'up':    setDirection(0, -1); break;
      case 'down':  setDirection(0, 1);  break;
      case 'left':  setDirection(-1, 0); break;
      case 'right': setDirection(1, 0);  break;
    }
  }

  document.addEventListener('keydown', (e) => {
    const key = e.key;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(key)) {
      e.preventDefault();
    }
    if (state !== 'playing') {
      startGame();
      return;
    }
    switch (key) {
      case 'ArrowUp':    case 'w': case 'W': handleInput('up');    break;
      case 'ArrowDown':  case 's': case 'S': handleInput('down');  break;
      case 'ArrowLeft':  case 'a': case 'A': handleInput('left');  break;
      case 'ArrowRight': case 'd': case 'D': handleInput('right'); break;
    }
  });

  // D-pad buttons
  ['up','down','left','right'].forEach(dir => {
    const btn = document.getElementById('btn-' + dir);
    btn.addEventListener('mousedown', () => handleInput(dir));
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); handleInput(dir); });
  });

  // Swipe controls
  let touchStartX = 0, touchStartY = 0;
  canvas.addEventListener('touchstart', (e) => {
    if (state !== 'playing') { startGame(); return; }
    const t = e.touches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });

  canvas.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      handleInput(dx > 0 ? 'right' : 'left');
    } else {
      handleInput(dy > 0 ? 'down' : 'up');
    }
  }, { passive: true });

  canvas.addEventListener('click', () => {
    if (state !== 'playing') startGame();
  });

  // ── Boot ──
  init();
  startMenuLoop();
})();
