import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Generate Textures
    this.createPixelTexture('player', 16, 16, '#00ff00');
    this.createPixelTexture('enemy1', 16, 16, '#ff0000');
    this.createPixelTexture('enemy2', 16, 16, '#ff00ff');
    this.createPixelTexture('enemy3', 16, 16, '#ffff00');
    this.createPixelTexture('wall', 32, 32, '#444444', true);
    this.createPixelTexture('floor', 32, 32, '#222222', true);
    this.createPixelTexture('stairs', 32, 32, '#0000ff');
    this.createPixelTexture('energy_drink', 8, 12, '#33ccff');
    this.createPixelTexture('pills', 10, 6, '#ffffff');
  }

  create() {
    this.scene.start('MenuScene');
  }

  private createPixelTexture(key: string, width: number, height: number, color: string, noisy: boolean = false) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      if (noisy) {
        // Background color
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        
        // Add some noise for texture
        for (let i = 0; i < 50; i++) {
          const x = Math.random() * width;
          const y = Math.random() * height;
          const w = Math.random() * 2 + 1;
          const h = Math.random() * 2 + 1;
          ctx.fillStyle = 'rgba(0,0,0,0.2)';
          ctx.fillRect(x, y, w, h);
        }
        
        // Border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, width, height);
      } else {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        
        // Simple detail
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(2, 2, width - 4, 2);
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, width, height);
      }
      
      this.textures.addCanvas(key, canvas);
    }
  }
}
