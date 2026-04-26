import * as Phaser from 'phaser';
import { useGameStore } from '../store/useGameStore';
import { Player } from './entities/Player';
import { Enemy } from './entities/Enemy';
import { NPC } from './entities/NPC';

export class MainScene extends Phaser.Scene {
  private player!: Player;
  private npcs!: NPC[];
  public enemies!: Phaser.GameObjects.Group; // Public so the Player's sword can access it later!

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
    // 1. Build the World
    const map = this.make.tilemap({ key: 'map' });
    const tileset = map.addTilesetImage('tuxmon-sample-32px-extruded', 'tiles');
    if (!tileset) return;

    const belowLayer = map.createLayer('Below Player', tileset, 0, 0);
    const worldLayer = map.createLayer('World', tileset, 0, 0);
    const aboveLayer = map.createLayer('Above Player', tileset, 0, 0);

    worldLayer?.setCollisionByProperty({ collides: true });
    aboveLayer?.setDepth(10);

    // 2. Instantiate our Encapsulated Entities
    this.player = new Player(this, 130, 200);
    
    const elder = new NPC(this, 200, 200, 0x00aaff, 'ELDER');
    const merchant = new NPC(this, 250, 130, 0x00ff00, 'MERCHANT');
    this.npcs = [elder, merchant];

    // We put enemies in a Group so we can easily check sword collisions against ALL of them at once
    this.enemies = this.add.group({ classType: Enemy, runChildUpdate: true }); 
    const firstEnemy = new Enemy(this, 400, 300, this.player);
    this.enemies.add(firstEnemy);

    // 3. Define the Physics Rules (Collisions)
    if (worldLayer) {
        this.physics.add.collider(this.player, worldLayer);
        this.physics.add.collider(this.enemies, worldLayer);
        this.physics.add.collider(this.npcs, worldLayer);
    }

    // --- THE EVENT-DRIVEN TRIGGER ZONES ---
    // Instead of distance math, we tell the physics engine to just watch for overlaps!
    this.npcs.forEach(npc => {
        this.physics.add.collider(this.player, npc); // Physical bumping
        this.physics.add.overlap(this.player, npc.triggerZone, () => npc.setPlayerInRange());
    });

    // We will wire up actual combat damage in our next steps. For now, just make them bump into each other.
    this.physics.add.collider(this.player, this.enemies);

    // 4. Setup Camera
    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    // 5. Setup Animations
    this.anims.create({ key: 'idle', frames: [ { key: 'player_art', frame: 4 } ], frameRate: 10 });
    this.anims.create({ key: 'walk-left', frames: this.anims.generateFrameNumbers('player_art', { start: 0, end: 3 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'walk-right', frames: this.anims.generateFrameNumbers('player_art', { start: 5, end: 8 }), frameRate: 10, repeat: -1 });
  }

  update() {
    const storeState = useGameStore.getState();

    // The Orchestrator's only real logic: If a UI menu is open, freeze the world.
    if (storeState.gameState !== 'EXPLORING') {
        this.player.setVelocity(0);
        this.player.anims.play('idle', true);
        return;
    }

    // --- DELEGATION ---
    // The Scene does NO math. It simply tells the entities: "Do your thing."
    this.player.update();
    this.npcs.forEach(npc => npc.update());
    // Note: Enemies update automatically because we passed `runChildUpdate: true` to their group!
  }
}