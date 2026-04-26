import * as Phaser from 'phaser';
import { EventBus, GameEvents } from '../managers/EventBus';

export class NPC extends Phaser.Physics.Arcade.Sprite {
  public triggerZone: Phaser.GameObjects.Zone;
  private isPlayerInRange: boolean = false;
  private eKey!: Phaser.Input.Keyboard.Key;
  private interactionType: string;
  
  // --- NEW: COOLDOWN FLAG ---
  private canInteract: boolean = true; 

  constructor(scene: Phaser.Scene, x: number, y: number, tint: number, interactionType: string) {
    super(scene, x, y, 'player_art');
    this.interactionType = interactionType;

    this.setTint(tint);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setImmovable(true);

    this.triggerZone = scene.add.zone(x, y, 100, 100);
    scene.physics.add.existing(this.triggerZone);
    
    const zoneBody = this.triggerZone.body as Phaser.Physics.Arcade.Body;
    zoneBody.setAllowGravity(false);
    zoneBody.moves = false;

    if (scene.input.keyboard) {
      this.eKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    }
  }

  public setPlayerInRange() {
    this.isPlayerInRange = true;
  }

  update() {
    // --- UPDATED: Check if we are allowed to interact ---
    if (this.isPlayerInRange && Phaser.Input.Keyboard.JustDown(this.eKey) && this.canInteract) {
      EventBus.emit(GameEvents.PLAYER_ENTERED_ZONE, this.interactionType);
      
      // Lock interactions for 500 milliseconds to prevent Input Bleed
      this.canInteract = false;
      this.scene.time.delayedCall(500, () => {
          this.canInteract = true;
      });
    }

    this.isPlayerInRange = false; 
  }
}