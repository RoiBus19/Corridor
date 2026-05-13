import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create(data: { message?: string, win?: boolean }) {
    const { width, height } = this.scale;
    
    this.add.rectangle(0, 0, width, height, 0x000000).setOrigin(0);

    const title = this.add.text(width / 2, height / 3, 'CORRIDORS OF SILENCE', {
      fontSize: '48px',
      color: '#ff0000',
      fontFamily: 'monospace',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    if (data.message) {
      this.add.text(width / 2, height / 2, data.message, {
        fontSize: '24px',
        color: data.win ? '#00ff00' : '#ffffff',
        fontFamily: 'monospace'
      }).setOrigin(0.5);
    }

    const startBtn = this.add.text(width / 2, height * 0.7, 'PRESS ANY KEY TO START', {
      fontSize: '20px',
      color: '#aaaaaa',
      fontFamily: 'monospace'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startBtn,
      alpha: 0,
      duration: 1000,
      yoyo: true,
      repeat: -1
    });

    this.input.keyboard?.once('keydown', () => {
      this.scene.start('GameScene', { floor: 1 });
    });
  }
}
