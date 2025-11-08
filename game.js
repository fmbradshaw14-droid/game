// Game constants
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 600;
const GROUND_LEVEL = CANVAS_HEIGHT - 50;
const PLATFORM_Y = CANVAS_HEIGHT - 200;
const PLATFORM_WIDTH = 200;
const PLATFORM_X = CANVAS_WIDTH / 2 - PLATFORM_WIDTH / 2;

// Weapon types
const WEAPONS = {
    FISTS: { name: 'Fists', damage: 10, range: 3, color: '#888' },
    SWORD: { name: 'Sword', damage: 20, range: 5, color: '#C0C0C0' },
    AXE: { name: 'Axe', damage: 25, range: 4, color: '#8B4513' },
    SPEAR: { name: 'Spear', damage: 18, range: 7, color: '#FFD700' },
    HAMMER: { name: 'Hammer', damage: 30, range: 3, color: '#654321' }
};

// Item types
const ITEMS = {
    HEALTH_POTION: { name: 'Health Potion', type: 'health', value: 30, color: '#ff0000', icon: '❤️' },
    WEAPON_UPGRADE: { name: 'Weapon Upgrade', type: 'weapon', value: null, color: '#ffd700', icon: '⚔️' },
    SPEED_BOOST: { name: 'Speed Boost', type: 'speed', value: 1.5, color: '#00ffff', icon: '⚡' }
};

class Player {
    constructor(x, y, name, color) {
        this.x = x;
        this.y = y;
        this.name = name;
        this.color = color;
        this.velocityX = 0;
        this.velocityY = 0;
        this.onGround = false;
        this.health = 100;
        this.maxHealth = 100;
        this.facing = 1; // 1 for right, -1 for left
        this.attacking = false;
        this.attackTimer = 0;
        this.attackHit = false;
        this.width = 40;
        this.height = 50;
        this.weapon = WEAPONS.FISTS;
        this.speedMultiplier = 1;
        this.speedBoostTimer = 0;
    }

    update(otherPlayer) {
        // Gravity
        if (!this.onGround) {
            this.velocityY += 0.8;
        }

        // Update position
        this.x += this.velocityX * this.speedMultiplier;
        this.y += this.velocityY;

        // Ground collision
        if (this.y >= GROUND_LEVEL - this.height) {
            this.y = GROUND_LEVEL - this.height;
            this.velocityY = 0;
            this.onGround = true;
        } else {
            this.onGround = false;
        }

        // Platform collision
        if (PLATFORM_X <= this.x + this.width / 2 <= PLATFORM_X + PLATFORM_WIDTH &&
            PLATFORM_Y - this.height <= this.y <= PLATFORM_Y) {
            this.y = PLATFORM_Y - this.height;
            this.velocityY = 0;
            this.onGround = true;
        }

        // Boundary collision
        if (this.x < 0) {
            this.x = 0;
            this.velocityX = 0;
        }
        if (this.x + this.width > CANVAS_WIDTH) {
            this.x = CANVAS_WIDTH - this.width;
            this.velocityX = 0;
        }

        // Friction
        this.velocityX *= 0.85;

        // Attack timer
        if (this.attacking) {
            this.attackTimer--;
            if (this.attackTimer > 5 && !this.attackHit) {
                this.checkAttackHit(otherPlayer);
            }
            if (this.attackTimer <= 0) {
                this.attacking = false;
                this.attackHit = false;
            }
        }

        // Speed boost timer
        if (this.speedBoostTimer > 0) {
            this.speedBoostTimer--;
            if (this.speedBoostTimer <= 0) {
                this.speedMultiplier = 1;
            }
        }
    }

    checkAttackHit(other) {
        if (!this.attacking || this.attackHit) return;

        const attackRange = this.weapon.range * 10;
        const attackX = this.x + (this.width / 2) + (this.facing * attackRange);

        const otherCenter = other.x + other.width / 2;
        if (Math.abs(attackX - otherCenter) < 30 && Math.abs(this.y - other.y) < 40) {
            other.health = Math.max(0, other.health - this.weapon.damage);
            other.velocityX += this.facing * 3;
            other.velocityY -= 2;
            this.attackHit = true;
        }
    }

    jump() {
        if (this.onGround) {
            this.velocityY = -12;
            this.onGround = false;
        }
    }

    attack() {
        if (!this.attacking) {
            this.attacking = true;
            this.attackTimer = 15;
            this.attackHit = false;
        }
    }

    moveLeft() {
        this.velocityX = -4;
        this.facing = -1;
    }

    moveRight() {
        this.velocityX = 4;
        this.facing = 1;
    }

    useItem(item) {
        switch (item.type) {
            case 'health':
                this.health = Math.min(this.maxHealth, this.health + item.value);
                break;
            case 'weapon':
                const weaponKeys = Object.keys(WEAPONS);
                const currentWeaponIndex = weaponKeys.findIndex(k => WEAPONS[k].name === this.weapon.name);
                const nextWeaponIndex = (currentWeaponIndex + 1) % weaponKeys.length;
                this.weapon = WEAPONS[weaponKeys[nextWeaponIndex]];
                break;
            case 'speed':
                this.speedMultiplier = item.value;
                this.speedBoostTimer = 600; // 10 seconds at 60fps
                break;
        }
    }

    draw(ctx) {
        ctx.save();
        
        // Flip context if facing left
        if (this.facing === -1) {
            ctx.translate(this.x + this.width, this.y);
            ctx.scale(-1, 1);
            ctx.translate(-this.width, 0);
        } else {
            ctx.translate(this.x, this.y);
        }

        // Draw player body
        ctx.fillStyle = this.color;
        ctx.fillRect(10, 10, 20, 30);

        // Draw head
        ctx.fillStyle = '#ffdbac';
        ctx.beginPath();
        ctx.arc(20, 15, 8, 0, Math.PI * 2);
        ctx.fill();

        // Draw eyes
        ctx.fillStyle = '#000';
        ctx.fillRect(17, 13, 2, 2);
        ctx.fillRect(21, 13, 2, 2);

        // Draw weapon if attacking
        if (this.attacking) {
            ctx.strokeStyle = this.weapon.color;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(30, 20);
            ctx.lineTo(30 + (this.weapon.range * 8), 20);
            ctx.stroke();
        } else {
            // Draw weapon on back
            ctx.strokeStyle = this.weapon.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(5, 15);
            ctx.lineTo(5, 35);
            ctx.stroke();
        }

        ctx.restore();

        // Draw name above player
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x + this.width / 2, this.y - 5);
    }
}

class Item {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 30;
        this.height = 30;
        this.collected = false;
        this.spawnTime = Date.now();
    }

    update(players) {
        // Check collision with players
        for (let player of players) {
            if (!this.collected &&
                player.x < this.x + this.width &&
                player.x + player.width > this.x &&
                player.y < this.y + this.height &&
                player.y + player.height > this.y) {
                player.useItem(ITEMS[this.type]);
                this.collected = true;
                return true;
            }
        }
        return false;
    }

    draw(ctx) {
        if (this.collected) return;

        const item = ITEMS[this.type];
        const time = (Date.now() - this.spawnTime) / 1000;
        const glow = Math.sin(time * 3) * 0.3 + 0.7;

        // Draw glow effect
        ctx.shadowBlur = 20;
        ctx.shadowColor = item.color;
        ctx.fillStyle = item.color;
        ctx.globalAlpha = glow;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        // Draw icon
        ctx.fillStyle = '#fff';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(item.icon, this.x + this.width / 2, this.y + this.height / 2 + 7);
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;

        this.player1 = null;
        this.player2 = null;
        this.items = [];
        this.keys = {};
        this.running = false;
        this.lastItemSpawn = Date.now();
        this.itemSpawnInterval = 5000; // 5 seconds

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            if (e.key === 'ArrowLeft') this.keys['arrowleft'] = true;
            if (e.key === 'ArrowRight') this.keys['arrowright'] = true;
            if (e.key === 'ArrowUp') this.keys['arrowup'] = true;
            if (e.key === 'ArrowDown') this.keys['arrowdown'] = true;
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
            if (e.key === 'ArrowLeft') this.keys['arrowleft'] = false;
            if (e.key === 'ArrowRight') this.keys['arrowright'] = false;
            if (e.key === 'ArrowUp') this.keys['arrowup'] = false;
            if (e.key === 'ArrowDown') this.keys['arrowdown'] = false;
        });

        // Start button
        document.getElementById('startButton').addEventListener('click', () => {
            this.start();
        });

        // Restart button
        document.getElementById('restartButton').addEventListener('click', () => {
            this.restart();
        });
    }

    start() {
        const player1Name = document.getElementById('player1Name').value || 'Player 1';
        const player2Name = document.getElementById('player2Name').value || 'Player 2';

        this.player1 = new Player(100, GROUND_LEVEL - 50, player1Name, '#4a90e2');
        this.player2 = new Player(CANVAS_WIDTH - 140, GROUND_LEVEL - 50, player2Name, '#e24a4a');
        this.items = [];
        this.running = true;

        document.getElementById('startScreen').style.display = 'none';
        document.getElementById('gameScreen').style.display = 'block';
        document.getElementById('gameOverScreen').style.display = 'none';

        this.updateHUD();
        this.gameLoop();
    }

    restart() {
        document.getElementById('gameOverScreen').style.display = 'none';
        document.getElementById('startScreen').style.display = 'block';
    }

    handleInput() {
        if (!this.running) return;

        // Player 1 controls
        if (this.keys['a']) this.player1.moveLeft();
        if (this.keys['d']) this.player1.moveRight();
        if (this.keys['w']) this.player1.jump();
        if (this.keys['s']) this.player1.attack();

        // Player 2 controls
        if (this.keys['arrowleft']) this.player2.moveLeft();
        if (this.keys['arrowright']) this.player2.moveRight();
        if (this.keys['arrowup']) this.player2.jump();
        if (this.keys['arrowdown']) this.player2.attack();
    }

    spawnItem() {
        const now = Date.now();
        if (now - this.lastItemSpawn > this.itemSpawnInterval && this.items.length < 3) {
            const itemTypes = Object.keys(ITEMS);
            const randomType = itemTypes[Math.floor(Math.random() * itemTypes.length)];
            const x = Math.random() * (CANVAS_WIDTH - 100) + 50;
            const y = Math.random() * (PLATFORM_Y - 100) + 50;
            this.items.push(new Item(x, y, randomType));
            this.lastItemSpawn = now;
        }
    }

    update() {
        if (!this.running) return;

        this.handleInput();
        this.player1.update(this.player2);
        this.player2.update(this.player1);

        // Update items
        this.items = this.items.filter(item => {
            const collected = item.update([this.player1, this.player2]);
            return !collected;
        });

        // Spawn new items
        this.spawnItem();

        // Check win condition
        if (this.player1.health <= 0 || this.player2.health <= 0) {
            this.running = false;
            this.showGameOver();
        }

        this.updateHUD();
    }

    updateHUD() {
        // Player 1 HUD
        document.getElementById('player1NameDisplay').textContent = this.player1.name;
        const p1HealthPercent = (this.player1.health / this.player1.maxHealth) * 100;
        document.getElementById('player1HealthFill').style.width = p1HealthPercent + '%';
        document.getElementById('player1HealthText').textContent = Math.round(p1HealthPercent) + '%';
        document.getElementById('player1Weapon').textContent = `Weapon: ${this.player1.weapon.name}`;
        
        if (p1HealthPercent < 30) {
            document.getElementById('player1HealthFill').classList.add('low');
        } else {
            document.getElementById('player1HealthFill').classList.remove('low');
        }

        // Player 2 HUD
        document.getElementById('player2NameDisplay').textContent = this.player2.name;
        const p2HealthPercent = (this.player2.health / this.player2.maxHealth) * 100;
        document.getElementById('player2HealthFill').style.width = p2HealthPercent + '%';
        document.getElementById('player2HealthText').textContent = Math.round(p2HealthPercent) + '%';
        document.getElementById('player2Weapon').textContent = `Weapon: ${this.player2.weapon.name}`;
        
        if (p2HealthPercent < 30) {
            document.getElementById('player2HealthFill').classList.add('low');
        } else {
            document.getElementById('player2HealthFill').classList.remove('low');
        }

        // Item count
        document.getElementById('itemCount').textContent = this.items.length;
    }

    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw background gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
        gradient.addColorStop(0, '#87ceeb');
        gradient.addColorStop(0.5, '#98d8c8');
        gradient.addColorStop(1, '#6b8e23');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw ground
        this.ctx.fillStyle = '#8B7355';
        this.ctx.fillRect(0, GROUND_LEVEL, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_LEVEL);
        this.ctx.fillStyle = '#654321';
        this.ctx.fillRect(0, GROUND_LEVEL, CANVAS_WIDTH, 5);

        // Draw platform
        this.ctx.fillStyle = '#8B7355';
        this.ctx.fillRect(PLATFORM_X, PLATFORM_Y, PLATFORM_WIDTH, 20);
        this.ctx.fillStyle = '#654321';
        this.ctx.fillRect(PLATFORM_X, PLATFORM_Y, PLATFORM_WIDTH, 5);

        // Draw items
        this.items.forEach(item => item.draw(this.ctx));

        // Draw players
        this.player1.draw(this.ctx);
        this.player2.draw(this.ctx);
    }

    showGameOver() {
        const winner = this.player1.health > 0 ? this.player1.name : this.player2.name;
        document.getElementById('winnerText').textContent = `🎉 ${winner} Wins! 🎉`;
        document.getElementById('gameScreen').style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'block';
    }

    gameLoop() {
        if (!this.running && this.player1 && this.player2) {
            // Still draw the final frame
            this.draw();
            return;
        }

        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
});

