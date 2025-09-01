const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game variables
let score = 0;
let lives = 3;
let gameOver = false;
let gameWon = false;

// Player
const player = {
    x: canvas.width / 2,
    y: canvas.height - 30,
    width: 20,
    height: 20,
    color: 'white',
    speed: 5,
    dx: 0
};

// Aliens
const alienInfo = {
    width: 20,
    height: 20,
    color: 'green',
    speed: 1,
    padding: 10,
    offsetTop: 30,
    offsetLeft: 30,
    rowCount: 5,
    columnCount: 11
};

const aliens = [];

for (let c = 0; c < alienInfo.columnCount; c++) {
    aliens[c] = [];
    for (let r = 0; r < alienInfo.rowCount; r++) {
        const x = c * (alienInfo.width + alienInfo.padding) + alienInfo.offsetLeft;
        const y = r * (alienInfo.height + alienInfo.padding) + alienInfo.offsetTop;
        aliens[c][r] = { x, y, status: 1 };
    }
}

// Bullets
const bulletInfo = {
    width: 3,
    height: 10,
    color: 'white',
    speed: 7
};

const bullets = [];

const alienBulletInfo = {
    width: 3,
    height: 10,
    color: 'yellow',
    speed: 5
};

const alienBullets = [];

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function movePlayer() {
    player.x += player.dx;

    // Wall detection
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    if (player.x < 0) {
        player.x = 0;
    }
}

let alienDirection = 1;

function moveAliens() {
    const hitEdge = aliens.some(column =>
        column.some(alien =>
            alien.status === 1 &&
            (alien.x + alienInfo.width >= canvas.width || alien.x <= 0)
        )
    );

    if (hitEdge) {
        alienDirection *= -1;
        for (let c = 0; c < alienInfo.columnCount; c++) {
            for (let r = 0; r < alienInfo.rowCount; r++) {
                aliens[c][r].y += alienInfo.height;
            }
        }
    }

    for (let c = 0; c < alienInfo.columnCount; c++) {
        for (let r = 0; r < alienInfo.rowCount; r++) {
            if (aliens[c][r].status === 1) {
                aliens[c][r].x += alienDirection * alienInfo.speed;
            }
        }
    }
}

function detectCollisions() {
    // Player bullets vs Aliens
    for (let i = 0; i < bullets.length; i++) {
        for (let c = 0; c < alienInfo.columnCount; c++) {
            for (let r = 0; r < alienInfo.rowCount; r++) {
                const alien = aliens[c][r];
                if (alien.status === 1) {
                    if (
                        bullets[i].x > alien.x &&
                        bullets[i].x < alien.x + alienInfo.width &&
                        bullets[i].y > alien.y &&
                        bullets[i].y < alien.y + alienInfo.height
                    ) {
                        alien.status = 0;
                        bullets.splice(i, 1);
                        i--;
                        score += 10;
                        return; // Exit after one hit
                    }
                }
            }
        }
    }

    // Alien bullets vs Player
    for (let i = 0; i < alienBullets.length; i++) {
        if (
            alienBullets[i].x > player.x &&
            alienBullets[i].x < player.x + player.width &&
            alienBullets[i].y > player.y &&
            alienBullets[i].y < player.y + player.height
        ) {
            alienBullets.splice(i, 1);
            i--;
            lives--;
            if (lives <= 0) {
                gameOver = true;
            }
        }
    }
}


function drawAliens() {
    for (let c = 0; c < alienInfo.columnCount; c++) {
        for (let r = 0; r < alienInfo.rowCount; r++) {
            const alien = aliens[c][r];
            if (alien.status === 1) {
                ctx.beginPath();
                ctx.rect(alien.x, alien.y, alienInfo.width, alienInfo.height);
                ctx.fillStyle = alienInfo.color;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function drawInfo() {
    ctx.font = '16px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText(`Score: ${score}`, 8, 20);
    ctx.fillText(`Lives: ${lives}`, canvas.width - 65, 20);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawPlayer();
    drawAliens();
    drawBullets();
    drawAlienBullets();
    drawInfo();

    if (gameOver) {
        ctx.font = '60px Arial';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        if (gameWon) {
            ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2);
        } else {
            ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
        }
        ctx.textAlign = 'left'; // reset
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();

function moveBullets() {
    for (let i = 0; i < bullets.length; i++) {
        bullets[i].y -= bulletInfo.speed;

        if (bullets[i].y < 0) {
            bullets.splice(i, 1);
            i--;
        }
    }
}

function drawBullets() {
    for (const bullet of bullets) {
        ctx.fillStyle = bulletInfo.color;
        ctx.fillRect(bullet.x, bullet.y, bulletInfo.width, bulletInfo.height);
    }
}

function keyDown(e) {
    if (e.key === 'Right' || e.key === 'ArrowRight') {
        player.dx = player.speed;
    } else if (e.key === 'Left' || e.key === 'ArrowLeft') {
        player.dx = -player.speed;
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        bullets.push({
            x: player.x + player.width / 2 - bulletInfo.width / 2,
            y: player.y
        });
    }
}

function keyUp(e) {
    if (
        e.key === 'Right' ||
        e.key === 'ArrowRight' ||
        e.key === 'Left' ||
        e.key === 'ArrowLeft'
    ) {
        player.dx = 0;
    }
}

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

function alienShoot() {
    const shooters = [];
    for (let c = 0; c < alienInfo.columnCount; c++) {
        for (let r = alienInfo.rowCount - 1; r >= 0; r--) {
            if (aliens[c][r].status === 1) {
                shooters.push(aliens[c][r]);
                break;
            }
        }
    }

    if (shooters.length > 0) {
        const shooter = shooters[Math.floor(Math.random() * shooters.length)];
        alienBullets.push({
            x: shooter.x + alienInfo.width / 2 - alienBulletInfo.width / 2,
            y: shooter.y + alienInfo.height
        });
    }
}

const alienShootInterval = setInterval(alienShoot, 2000);

function update() {
    if (gameOver) {
        clearInterval(alienShootInterval);
        return;
    }

    movePlayer();
    moveAliens();
    moveBullets();
    moveAlienBullets();
    detectCollisions();

    // Check for win condition
    const allAliensDead = aliens.every(column => column.every(alien => alien.status === 0));
    if (allAliensDead) {
        gameWon = true;
        gameOver = true;
    }
}

function moveAlienBullets() {
    for (let i = 0; i < alienBullets.length; i++) {
        alienBullets[i].y += alienBulletInfo.speed;

        if (alienBullets[i].y > canvas.height) {
            alienBullets.splice(i, 1);
            i--;
        }
    }
}

function drawAlienBullets() {
    for (const bullet of alienBullets) {
        ctx.fillStyle = alienBulletInfo.color;
        ctx.fillRect(bullet.x, bullet.y, alienBulletInfo.width, alienBulletInfo.height);
    }
}
