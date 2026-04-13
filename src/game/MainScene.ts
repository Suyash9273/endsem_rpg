import * as Phaser from 'phaser';
import { useGameStore } from '../store/useGameStore';
import { Howl } from 'howler';

export class MainScene extends Phaser.Scene {
  private player?: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: any;
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private eKey?: Phaser.Input.Keyboard.Key;
  private npc?: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private facingDirection: string = 'down';
  private isAttacking: boolean = false;
  private enemies?: Phaser.Physics.Arcade.Group;
  private playerHp: number = 100;
  private isInvulnerable: boolean = false;

  // --- NEW: THE BACKGROUND MUSIC ---
  private bgMusic = new Howl({
    src: ['https://labs.phaser.io/assets/audio/CatAstroPhi_shmup_normal.mp3'], // Epic 8-bit retro adventure track!
    volume: 0.15, // Keep it quiet so we can hear sound effects
    loop: true,   // Loop the song forever
  });
  private musicStarted: boolean = false;

  // --- FIXED: ATTACK SOUND ---
  private attackSound = new Howl({
    src: ['https://labs.phaser.io/assets/audio/SoundEffects/key.wav'], // Swapped to a reliable metallic sound
    volume: 0.4,
  });

  private hitSound = new Howl({
    src: ['https://labs.phaser.io/assets/audio/SoundEffects/squit.wav'],
    volume: 0.5,
  });

  constructor() {
    super({ key: 'MainScene' });
  }

  preload() {
    this.load.tilemapTiledJSON('map', 'https://mikewesthad.github.io/phaser-3-tilemap-blog-posts/post-1/assets/tilemaps/tuxemon-town.json');
    this.load.image('tiles', 'https://mikewesthad.github.io/phaser-3-tilemap-blog-posts/post-1/assets/tilesets/tuxmon-sample-32px-extruded.png');
    this.load.spritesheet('player_art', 'https://labs.phaser.io/assets/sprites/dude.png', { frameWidth: 32, frameHeight: 48 });
    this.load.spritesheet('enemy_art', 'https://labs.phaser.io/assets/sprites/baddie.png', { frameWidth: 32, frameHeight: 32 });
  }

  create() {
    // --- IMPORTANT: Stop the music if the player dies and the scene restarts! ---
    this.bgMusic.stop();
    this.musicStarted = false;

    this.playerHp = 100;
    this.isInvulnerable = false;
    this.isAttacking = false;
    useGameStore.getState().setHp(100);

    const map = this.make.tilemap({ key: 'map' });
    const tileset = map.addTilesetImage('tuxmon-sample-32px-extruded', 'tiles');
    if (!tileset) return;

    const belowLayer = map.createLayer('Below Player', tileset, 0, 0);
    const worldLayer = map.createLayer('World', tileset, 0, 0);
    const aboveLayer = map.createLayer('Above Player', tileset, 0, 0);

    worldLayer?.setCollisionByProperty({ collides: true });
    aboveLayer?.setDepth(10);

    this.player = this.physics.add.sprite(130, 200, 'player_art');
    
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.player.setCollideWorldBounds(true);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    this.npc = this.physics.add.sprite(200, 200, 'player_art');
    this.npc.setTint(0x00aaff); 
    this.npc.setImmovable(true);

    (this as any).shopkeeper = this.physics.add.sprite(250, 130, 'player_art');
    (this as any).shopkeeper.setTint(0x00ff00); 
    (this as any).shopkeeper.setImmovable(true);

    this.enemies = this.physics.add.group();
    const firstEnemy = this.enemies.create(400, 300, 'enemy_art');
    firstEnemy.setData('hp', 3); 
    
    if (worldLayer) {
        this.physics.add.collider(this.player, worldLayer);
        this.physics.add.collider(this.enemies, worldLayer); 
        this.physics.add.collider(this.npc, worldLayer); 
        this.physics.add.collider((this as any).shopkeeper, worldLayer);
    }
    
    this.physics.add.collider(this.player, this.npc);
    this.physics.add.collider(this.player, (this as any).shopkeeper);
    this.physics.add.collider(this.player, this.enemies, this.handlePlayerHit, undefined, this);

    this.anims.create({ key: 'idle', frames: [ { key: 'player_art', frame: 4 } ], frameRate: 10 });
    this.anims.create({ key: 'walk-left', frames: this.anims.generateFrameNumbers('player_art', { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'walk-right', frames: this.anims.generateFrameNumbers('player_art', { start: 5, end: 8 }), frameRate: 10, repeat: -1 });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys(); 
      this.wasd = this.input.keyboard.addKeys({ up: Phaser.Input.Keyboard.KeyCodes.W, down: Phaser.Input.Keyboard.KeyCodes.S, left: Phaser.Input.Keyboard.KeyCodes.A, right: Phaser.Input.Keyboard.KeyCodes.D });
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    }
  }

  update() {
    if (!this.player || !this.cursors || !this.wasd || !this.spaceKey || !this.eKey || !this.enemies) return;

    const storeState = useGameStore.getState();

    // --- NEW: START MUSIC ON FIRST INPUT ---
    if (!this.musicStarted) {
      if (
        this.cursors.left.isDown || this.cursors.right.isDown || this.cursors.up.isDown || this.cursors.down.isDown ||
        this.wasd.left.isDown || this.wasd.right.isDown || this.wasd.up.isDown || this.wasd.down.isDown ||
        this.spaceKey.isDown || this.eKey.isDown
      ) {
        this.bgMusic.play();
        this.musicStarted = true;
      }
    }

    if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
        if (storeState.isShopOpen) return; 

        if (storeState.isDialogueOpen) {
            storeState.advanceDialogue();
        } else {
            const distShop = Phaser.Math.Distance.Between(this.player.x, this.player.y, (this as any).shopkeeper.x, (this as any).shopkeeper.y);
            const distNpc = this.npc ? Phaser.Math.Distance.Between(this.player.x, this.player.y, this.npc.x, this.npc.y) : 999;

            if (distShop < 60) storeState.openShop();
            else if (distNpc < 60) {
                storeState.openDialogue([
                    "The ash falls heavy today, traveler...",
                    "You seek the Echoes, don't you?",
                    "Be careful outside the town walls. The creatures have grown bold."
                ]);
            }
        }
    }

    if (storeState.isDialogueOpen || storeState.isShopOpen) {
        this.player.setVelocity(0);
        this.player.anims.play('idle', true);
        return; 
    }

    this.enemies.getChildren().forEach((enemyObject) => {
        const enemy = enemyObject as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
        this.physics.moveToObject(enemy, this.player!, 50);
    });

    if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.isAttacking) {
      this.performAttack();
    }

    if (this.isAttacking) return; 

    this.player.setVelocity(0);
    const speed = 160;
    let isMoving = false;

    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.player.setVelocityX(-speed); this.player.anims.play('walk-left', true); this.facingDirection = 'left'; isMoving = true;
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.player.setVelocityX(speed); this.player.anims.play('walk-right', true); this.facingDirection = 'right'; isMoving = true;
    }

    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      this.player.setVelocityY(-speed); this.facingDirection = 'up'; isMoving = true;
    } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
      this.player.setVelocityY(speed); this.facingDirection = 'down'; isMoving = true;
    }

    if (this.player.body.velocity.x !== 0 && this.player.body.velocity.y !== 0) {
      this.player.body.velocity.normalize().scale(speed);
    }

    if (!isMoving) this.player.anims.play('idle', true);
  }

  private performAttack() {
    if (!this.player || !this.enemies) return;
    this.isAttacking = true;
    this.player.setVelocity(0);
    
    this.attackSound.play(); // This will now play a metallic sound every time you swing!

    let offsetX = 0; let offsetY = 0; const distance = 32;
    if (this.facingDirection === 'left') offsetX = -distance;
    else if (this.facingDirection === 'right') offsetX = distance;
    else if (this.facingDirection === 'up') offsetY = -distance;
    else if (this.facingDirection === 'down') offsetY = distance;
    
    const sword = this.add.rectangle(this.player.x + offsetX, this.player.y + offsetY, 32, 32, 0xffaa00);
    this.physics.add.existing(sword);
    this.physics.add.overlap(sword, this.enemies, this.handleEnemyHit, undefined, this);
    
    this.time.delayedCall(200, () => { sword.destroy(); this.isAttacking = false; });
  }

  private handlePlayerHit(playerObj: any, enemyObj: any) {
    if (this.isInvulnerable || !this.player) return;
    
    this.hitSound.play();

    this.playerHp -= 10;
    useGameStore.getState().setHp(this.playerHp);
    this.isInvulnerable = true;
    this.player.setTint(0xff0000);
    this.time.delayedCall(1000, () => {
      this.player?.clearTint();
      this.isInvulnerable = false;
    });
    if (this.playerHp <= 0) {
      this.scene.restart();
    }
  }

  private handleEnemyHit(swordObj: any, enemyObj: any) {
    swordObj.body.enable = false;
    
    this.hitSound.play();

    let currentHp = enemyObj.getData('hp');
    currentHp -= 1;
    enemyObj.setData('hp', currentHp);
    enemyObj.setTint(0xff0000);
    this.time.delayedCall(150, () => { if (enemyObj && enemyObj.active) enemyObj.clearTint(); });
    
    if (currentHp <= 0) {
      enemyObj.destroy();
      useGameStore.getState().addGold(15);
    }
  }
}