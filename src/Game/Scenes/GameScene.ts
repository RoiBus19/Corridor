import Phaser from 'phaser';
import { generateDungeon, TileType, DungeonMap } from '../DungeonGenerator';

interface GameData {
  floor: number;
}

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private enemy!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private floor: number = 1;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: any;
  
  // Stats
  private stamina: number = 100;
  private maxStamina: number = 100;
  private noise: number = 0;
  private sanityFlashlightRadius: number = 150;
  private baseFlashlightRadius: number = 150;
  
  // UI
  private staminaBar!: Phaser.GameObjects.Graphics;
  private noiseBar!: Phaser.GameObjects.Graphics;
  private debugText!: Phaser.GameObjects.Text;
  
  // Map
  private mapData!: DungeonMap;
  private wallGroup!: Phaser.Physics.Arcade.StaticGroup;
  private pickupGroup!: Phaser.Physics.Arcade.Group;
  private stairs!: Phaser.GameObjects.Sprite;
  
  // Lighting
  private lightLayer!: Phaser.GameObjects.RenderTexture;
  private visionGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super('GameScene');
  }

  init(data: GameData) {
    this.floor = data.floor || 1;
    this.stamina = 100;
    this.noise = 0;
  }

  create() {
    const { width, height } = this.scale;

    // 1. Generate Dungeon
    this.mapData = generateDungeon(40, 40, this.floor);
    
    // 2. Physics / Collision Groups
    this.wallGroup = this.physics.add.staticGroup();
    this.pickupGroup = this.physics.add.group();
    
    // 3. Render Map
    const tileSize = 32;
    for (let y = 0; y < this.mapData.height; y++) {
      for (let x = 0; x < this.mapData.width; x++) {
        const tile = this.mapData.tiles[y][x];
        const px = x * tileSize + tileSize / 2;
        const py = y * tileSize + tileSize / 2;

        if (tile === TileType.WALL) {
          this.wallGroup.create(px, py, 'wall');
        } else {
          this.add.image(px, py, 'floor');
          
          if (tile === TileType.STAIRS) {
            this.stairs = this.physics.add.sprite(px, py, 'stairs');
            this.physics.add.existing(this.stairs, true);
          }
        }
      }
    }

    // 4. Pickups
    this.mapData.pickups.forEach(p => {
      const px = p.x * tileSize + tileSize / 2;
      const py = p.y * tileSize + tileSize / 2;
      const sprite = this.pickupGroup.create(px, py, p.type === TileType.PICKUP_STAMINA ? 'energy_drink' : 'pills');
      sprite.setData('type', p.type);
    });

    // 5. Player
    const pSpawn = this.mapData.playerSpawn;
    this.player = this.physics.add.sprite(pSpawn.x * tileSize + tileSize / 2, pSpawn.y * tileSize + tileSize / 2, 'player');
    this.player.setCollideWorldBounds(true);
    
    // 6. Enemy
    const eSpawn = this.mapData.enemySpawn;
    this.enemy = this.physics.add.sprite(eSpawn.x * tileSize + tileSize / 2, eSpawn.y * tileSize + tileSize / 2, `enemy${this.floor}`);
    this.enemy.setData('state', 'idle');

    // 7. Collisions
    this.physics.add.collider(this.player, this.wallGroup);
    this.physics.add.collider(this.enemy, this.wallGroup);
    
    this.physics.add.overlap(this.player, this.stairs, () => this.nextFloor());
    this.physics.add.overlap(this.player, this.enemy, () => this.gameOver());
    this.physics.add.overlap(this.player, this.pickupGroup, (player, pickup: any) => {
      const type = pickup.getData('type');
      if (type === TileType.PICKUP_STAMINA) {
        this.stamina = Math.min(this.maxStamina, this.stamina + 50);
      } else {
        this.sanityFlashlightRadius += 50;
        this.time.delayedCall(10000, () => {
          this.sanityFlashlightRadius = Math.max(this.baseFlashlightRadius, this.sanityFlashlightRadius - 50);
        });
      }
      pickup.destroy();
    });

    // 8. Camera
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.5);

    // 9. Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,SHIFT');

    // 10. Lighting (Flashlight)
    this.visionGraphics = this.make.graphics({ x: 0, y: 0, add: false });
    this.lightLayer = this.add.renderTexture(0, 0, width * 2, height * 2); // Bigger for scrolling
    this.lightLayer.setDepth(100);
    this.lightLayer.setScrollFactor(0);
    this.lightLayer.setAlpha(0.95);

    // 11. HUD
    this.staminaBar = this.add.graphics().setScrollFactor(0).setDepth(200);
    this.noiseBar = this.add.graphics().setScrollFactor(0).setDepth(200);
    this.debugText = this.add.text(10, 10, `Floor: ${this.floor}/3`, { fontSize: '16px', color: '#fff', backgroundColor: '#000' }).setScrollFactor(0).setDepth(200);
  }

  update(time: number, delta: number) {
    if (!this.player.active) return;

    this.handlePlayerMovement(delta);
    this.handleEnemyAI();
    this.updateHUD();
    this.updateFlashlight();
  }

  private handlePlayerMovement(delta: number) {
    const isShift = this.keys.SHIFT.isDown;
    let speed = 120;
    let staminaCost = 0.1 * delta;

    if (isShift && this.stamina > 0) {
      speed = 220;
      this.stamina -= staminaCost;
      this.noise = Math.min(100, this.noise + 0.5 * delta);
    } else {
      this.stamina = Math.min(this.maxStamina, this.stamina + 0.05 * delta);
      this.noise = Math.max(0, this.noise - 0.2 * delta);
    }

    // Forced walk if stamina empty
    if (this.stamina <= 0) {
      this.stamina = 0;
      speed = 80;
    }

    let vx = 0;
    let vy = 0;

    if (this.cursors.left.isDown || this.keys.A.isDown) vx = -1;
    else if (this.cursors.right.isDown || this.keys.D.isDown) vx = 1;

    if (this.cursors.up.isDown || this.keys.W.isDown) vy = -1;
    else if (this.cursors.down.isDown || this.keys.S.isDown) vy = 1;

    // Normalize for 8-directional
    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    this.player.setVelocity(vx * speed, vy * speed);
  }

  private handleEnemyAI() {
    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.enemy.x, this.enemy.y);
    const detectionRange = 250 + (this.noise * 2);

    if (this.enemy.getData('state') === 'idle') {
      if (dist < detectionRange) {
        this.enemy.setData('state', 'chase');
      }
    } else {
      // Simple chase towards player
      this.physics.moveToObject(this.enemy, this.player, 100 + (this.floor * 15));
      
      if (dist > detectionRange + 100) {
        this.enemy.setData('state', 'idle');
        this.enemy.setVelocity(0);
      }
    }
  }

  private updateHUD() {
    this.staminaBar.clear();
    // Stamina
    this.staminaBar.fillStyle(0x333333, 1);
    this.staminaBar.fillRect(10, 35, 100, 10);
    this.staminaBar.fillStyle(0x00ff00, 1);
    this.staminaBar.fillRect(10, 35, this.stamina, 10);

    // Noise
    this.noiseBar.clear();
    this.noiseBar.fillStyle(0x333333, 1);
    this.noiseBar.fillRect(10, 50, 100, 10);
    this.noiseBar.fillStyle(0xff0000, 1);
    this.noiseBar.fillRect(10, 50, this.noise, 10);
    
    this.debugText.setText([
        `Floor: ${this.floor}/3`,
        `Noise: ${Math.floor(this.noise)}%`,
        `Stamina: ${Math.floor(this.stamina)}%`
    ]);
  }

  private updateFlashlight() {
    const { width, height } = this.scale;
    
    this.visionGraphics.clear();
    this.visionGraphics.fillStyle(0xffffff, 1);
    
    // Centered on screen because lightLayer is fixed to camera
    const screenX = this.player.x - this.cameras.main.worldView.x;
    const screenY = this.player.y - this.cameras.main.worldView.y;
    
    this.visionGraphics.fillCircle(screenX, screenY, this.sanityFlashlightRadius);

    this.lightLayer.clear();
    this.lightLayer.fill(0x000000, 0.95);
    this.lightLayer.erase(this.visionGraphics);
  }

  private nextFloor() {
    if (this.floor < 3) {
      this.scene.restart({ floor: this.floor + 1 });
    } else {
      this.scene.start('MenuScene', { message: 'YOU ESCAPED THE FACILITY', win: true });
    }
  }

  private gameOver() {
    this.scene.start('MenuScene', { message: 'THE DARKNESS CONSUMED YOU', win: false });
  }
}
