const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;

// Simple maze: 1=wall, 2=dot, 0=empty
let maze = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,3,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,2,1,1,1,2,1,1,2,1,1,1,2,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,2,1,2,1,1,1,1,1,1,2,1,2,1,1,2,1],
    [1,2,2,2,3,1,2,2,2,1,1,2,2,2,1,2,2,2,2,1],
    [1,1,1,1,2,1,1,1,0,1,1,0,1,1,1,2,1,1,1,1],
    [0,0,0,1,2,1,0,0,0,0,0,0,0,0,1,2,1,0,0,0],
    [1,1,1,1,2,1,0,1,1,1,1,1,1,2,1,2,1,1,1,1],
    [0,0,0,0,2,0,0,1,0,0,0,0,1,0,0,2,0,0,0,0],
    [1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1],
    [1,2,2,2,2,2,2,0,0,1,1,0,0,2,2,2,2,2,2,1],
    [1,2,1,1,2,1,2,1,0,1,1,0,1,2,1,2,1,1,2,1],
    [1,2,2,1,2,2,2,1,0,0,0,0,1,2,2,2,1,2,2,1],
    [1,1,2,1,1,1,2,1,1,1,1,1,1,2,1,1,1,2,1,1],
    [1,2,2,2,0,0,2,0,0,0,0,0,0,2,0,0,2,2,2,1],
    [1,2,1,2,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,3,1,1,1,2,1,1,2,1,1,1,2,1,1,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Player position (grid coords)
let playerX = 1;
let playerY = 1;

// Count initial dots (only regular dots)
let totalDots = 0;
let eatenDots = 0;
for (let row of maze) {
    for (let cell of row) {
        if (cell === 2) totalDots++;
    }
}

let score = 0;
let lives = 3;
let powerMode = false;
let powerEndTime = 0;

let ghosts = [
    {x: 9, y: 8, dx: 0, dy: 0},
    {x: 14, y: 7, dx: 0, dy: 0},
    {x: 6, y: 12, dx: 0, dy: 0}
];

// Direction for player movement
let playerDx = 0;
let playerDy = 0;

// Game state
let gameOver = false;
let won = false;

// Key event listener
document.addEventListener('keydown', (e) => {
    if (gameOver) return;
    switch (e.key) {
        case 'ArrowUp':
            playerDx = 0;
            playerDy = -1;
            e.preventDefault();
            break;
        case 'ArrowDown':
            playerDx = 0;
            playerDy = 1;
            e.preventDefault();
            break;
        case 'ArrowLeft':
            playerDx = -1;
            playerDy = 0;
            e.preventDefault();
            break;
        case 'ArrowRight':
            playerDx = 1;
            playerDy = 0;
            e.preventDefault();
            break;
    }
});

// Move function
function movePlayer() {
    let newX = playerX + playerDx;
    let newY = playerY + playerDy;
    if (newX >= 0 && newX < GRID_SIZE && newY >= 0 && newY < GRID_SIZE && maze[newY][newX] !== 1) {
        playerX = newX;
        playerY = newY;
        const cell = maze[playerY][playerX];
        if (cell === 2) {
            maze[playerY][playerX] = 0;
            score += 10;
            eatenDots++;
        } else if (cell === 3) {
            maze[playerY][playerX] = 0;
            score += 50;
            powerMode = true;
            powerEndTime = Date.now() + 10000;
        }
    }
    playerDx = 0;
    playerDy = 0;
}

// Simple random ghost movement
function moveGhosts() {
    ghosts.forEach(ghost => {
        if (Math.random() < 0.2) {
            const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]];
            const randDir = directions[Math.floor(Math.random() * 4)];
            ghost.dx = randDir[0];
            ghost.dy = randDir[1];
        }
        let newX = ghost.x + ghost.dx;
        let newY = ghost.y + ghost.dy;
        // Tunnel wrap-around
        if (newX < 0) newX = GRID_SIZE - 1;
        if (newX >= GRID_SIZE) newX = 0;
        if (newY >= 0 && newY < GRID_SIZE && maze[newY][newX] !== 1) {
            ghost.x = newX;
            ghost.y = newY;
        } else {
            ghost.dx = -ghost.dx;
            ghost.dy = -ghost.dy;
        }
    });
}

// Check collision
function checkCollisions() {
    ghosts.forEach(ghost => {
        if (playerX === ghost.x && playerY === ghost.y) {
            if (powerMode) {
                score += 200;
                ghost.x = Math.floor(Math.random() * GRID_SIZE);
                ghost.y = Math.floor(Math.random() * GRID_SIZE);
                while (maze[ghost.y][ghost.x] === 1) {
                    ghost.x = Math.floor(Math.random() * GRID_SIZE);
                    ghost.y = Math.floor(Math.random() * GRID_SIZE);
                }
                ghost.dx = -ghost.dx;
                ghost.dy = -ghost.dy;
            } else {
                lives--;
                if (lives <= 0) {
                    gameOver = true;
                    alert('Game Over! No lives left.');
                } else {
                    playerX = 1;
                    playerY = 1;
                    ghosts[0] = {x: 9, y: 8, dx: 0, dy: 0};
                    ghosts[1] = {x: 14, y: 7, dx: 0, dy: 0};
                    ghosts[2] = {x: 6, y: 12, dx: 0, dy: 0};
                }
            }
        }
    });
}

// Draw function
function draw() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw walls
    ctx.fillStyle = 'blue';
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (maze[y][x] === 1) {
                ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            }
        }
    }

    // Draw dots
    ctx.fillStyle = 'yellow';
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (maze[y][x] === 2) {
                ctx.beginPath();
                ctx.arc(x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + CELL_SIZE / 2, 3, 0, 2 * Math.PI);
                ctx.fill();
            } else if (maze[y][x] === 3) {
                ctx.fillStyle = 'blue';
                ctx.beginPath();
                ctx.arc(x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + CELL_SIZE / 2, 6, 0, 2 * Math.PI);
                ctx.fill();
                ctx.fillStyle = 'yellow'; // Reset for next
            }
        }
    }

    // Draw player (yellow circle)
    ctx.fillStyle = 'yellow';
    ctx.beginPath();
    ctx.arc(playerX * CELL_SIZE + CELL_SIZE / 2, playerY * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 3, 0, 2 * Math.PI);
    ctx.fill();

    // Draw ghosts
    const ghostColor = powerMode ? 'blue' : 'red';
    ctx.fillStyle = ghostColor;
    ghosts.forEach(ghost => {
        ctx.beginPath();
        ctx.arc(ghost.x * CELL_SIZE + CELL_SIZE / 2, ghost.y * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 3, 0, 2 * Math.PI);
        ctx.fill();
    });

    // Draw score and lives
    ctx.fillStyle = 'white';
    ctx.font = '16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 10, 20);
    ctx.fillText(`Lives: ${lives}`, 10, 40);

    // Game over text
    if (gameOver) {
        ctx.fillStyle = 'white';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        if (won) {
            ctx.fillText('You Won!', canvas.width / 2, canvas.height / 2);
        } else if (lives <= 0) {
            ctx.fillText('Game Over - No lives left', canvas.width / 2, canvas.height / 2);
        } else {
            ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2);
        }
        ctx.fillText('Refresh to restart', canvas.width / 2, canvas.height / 2 + 30);
    }
}

// Game loop
function gameLoop() {
    if (!gameOver) {
        movePlayer();
        moveGhosts();
        if (powerMode && Date.now() > powerEndTime) {
            powerMode = false;
        }
        checkCollisions();
        if (eatenDots === totalDots) {
            won = true;
            gameOver = true;
            alert('You won! All dots collected.');
        }
    }
    draw();
    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();