// 霓虹贪吃蛇游戏
// 创建自 Minis on iPhone

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏配置
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;

// 游戏状态
let snake = [];
let food = {};
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameSpeed = 100;
let gameLoop = null;
let isGameRunning = false;
let isPaused = false;

// DOM 元素
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayMessage = document.getElementById('overlayMessage');
const startBtn = document.getElementById('startBtn');
const diffBtns = document.querySelectorAll('.diff-btn');

// 初始化
function init() {
    highScoreEl.textContent = highScore;
    setupEventListeners();
    drawInitialScreen();
}

// 绘制初始界面
function drawInitialScreen() {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }
}

// 设置事件监听
function setupEventListeners() {
    // 键盘控制
    document.addEventListener('keydown', handleKeyPress);
    
    // 开始按钮
    startBtn.addEventListener('click', startGame);
    
    // 难度选择
    diffBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            diffBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameSpeed = parseInt(btn.dataset.speed);
            if (!isGameRunning) {
                drawInitialScreen();
            }
        });
    });
}

// 键盘处理
function handleKeyPress(e) {
    // 暂停功能
    if (e.code === 'Space') {
        if (isGameRunning) {
            togglePause();
        }
        e.preventDefault();
        return;
    }
    
    // 方向控制
    const keyMap = {
        'ArrowUp': { x: 0, y: -1 },
        'ArrowDown': { x: 0, y: 1 },
        'ArrowLeft': { x: -1, y: 0 },
        'ArrowRight': { x: 1, y: 0 }
    };
    
    if (keyMap[e.code]) {
        e.preventDefault();
        const newDir = keyMap[e.code];
        
        // 防止反向移动
        if (newDir.x !== -direction.x && newDir.y !== -direction.y) {
            nextDirection = newDir;
        }
        
        // 如果游戏未开始，按方向键开始
        if (!isGameRunning && overlay.classList.contains('hidden') === false) {
            startGame();
        }
    }
}

// 开始游戏
function startGame() {
    snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    scoreEl.textContent = score;
    isGameRunning = true;
    isPaused = false;
    overlay.classList.add('hidden');
    
    generateFood();
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, gameSpeed);
}

// 切换暂停
function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
        overlayTitle.textContent = '游戏暂停';
        overlayMessage.textContent = '按 Space 继续';
        startBtn.textContent = '继续';
        overlay.classList.remove('hidden');
    } else {
        overlay.classList.add('hidden');
    }
}

// 生成食物
function generateFood() {
    let valid = false;
    while (!valid) {
        food = {
            x: Math.floor(Math.random() * TILE_COUNT),
            y: Math.floor(Math.random() * TILE_COUNT)
        };
        
        // 确保食物不在蛇身上
        valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
    }
}

// 游戏更新
function update() {
    if (isPaused) return;
    
    direction = { ...nextDirection };
    
    // 计算新头部位置
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };
    
    // 碰撞检测 - 墙壁
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }
    
    // 碰撞检测 - 自己
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    // 移动蛇
    snake.unshift(head);
    
    // 吃食物
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreEl.textContent = score;
        generateFood();
    } else {
        snake.pop();
    }
    
    draw();
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }
    
    // 绘制食物（霓虹效果）
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0080';
    ctx.fillStyle = '#ff0080';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // 绘制蛇
    snake.forEach((segment, index) => {
        const isHead = index === 0;
        
        // 霓虹渐变
        const gradient = ctx.createRadialGradient(
            segment.x * GRID_SIZE + GRID_SIZE / 2,
            segment.y * GRID_SIZE + GRID_SIZE / 2,
            0,
            segment.x * GRID_SIZE + GRID_SIZE / 2,
            segment.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2
        );
        
        if (isHead) {
            gradient.addColorStop(0, '#00ffff');
            gradient.addColorStop(1, '#00ff88');
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00ff88';
        } else {
            const intensity = 1 - (index / snake.length) * 0.5;
            gradient.addColorStop(0, `rgba(0, 255, 136, ${intensity})`);
            gradient.addColorStop(1, `rgba(0, 200, 100, ${intensity})`);
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ff88';
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(
            segment.x * GRID_SIZE + 1,
            segment.y * GRID_SIZE + 1,
            GRID_SIZE - 2,
            GRID_SIZE - 2
        );
        
        // 绘制蛇眼睛（头部）
        if (isHead) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#0a0a0a';
            const eyeSize = 3;
            const eyeOffset = 5;
            
            if (direction.x === 1) { // 右
                ctx.fillRect(segment.x * GRID_SIZE + eyeOffset + 4, segment.y * GRID_SIZE + 5, eyeSize, eyeSize);
                ctx.fillRect(segment.x * GRID_SIZE + eyeOffset + 4, segment.y * GRID_SIZE + 12, eyeSize, eyeSize);
            } else if (direction.x === -1) { // 左
                ctx.fillRect(segment.x * GRID_SIZE + eyeOffset - 1, segment.y * GRID_SIZE + 5, eyeSize, eyeSize);
                ctx.fillRect(segment.x * GRID_SIZE + eyeOffset - 1, segment.y * GRID_SIZE + 12, eyeSize, eyeSize);
            } else if (direction.y === -1) { // 上
                ctx.fillRect(segment.x * GRID_SIZE + 5, segment.y * GRID_SIZE + eyeOffset - 1, eyeSize, eyeSize);
                ctx.fillRect(segment.x * GRID_SIZE + 12, segment.y * GRID_SIZE + eyeOffset - 1, eyeSize, eyeSize);
            } else { // 下
                ctx.fillRect(segment.x * GRID_SIZE + 5, segment.y * GRID_SIZE + eyeOffset + 4, eyeSize, eyeSize);
                ctx.fillRect(segment.x * GRID_SIZE + 12, segment.y * GRID_SIZE + eyeOffset + 4, eyeSize, eyeSize);
            }
        }
    });
    
    ctx.shadowBlur = 0;
}

// 游戏结束
function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoop);
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreEl.textContent = highScore;
    }
    
    // 显示结束界面
    overlayTitle.textContent = '游戏结束!';
    overlayMessage.textContent = `得分：${score} | 最高分：${highScore}`;
    startBtn.textContent = '再来一局';
    overlay.classList.remove('hidden');
}

// 启动
init();
