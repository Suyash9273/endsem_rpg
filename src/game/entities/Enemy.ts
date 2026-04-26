import * as Phaser from 'phaser'

export class Enemy extends Phaser.Physics.Arcade.Sprite {
    //encapsulated stats, only enemy knows it's hp and speed
    private hp: number = 3;
    private speed: number = 50;

    //The target it will chase(our Player)
    private target: Phaser.Physics.Arcade.Sprite;

    constructor(scene: Phaser.Scene, x: number, y: number, target: Phaser.Physics.Arcade.Sprite) {
        super(scene, x, y, 'enemy_art');
        this.target = target;

        //1. Register with the scene
        scene.add.existing(this);
        scene.physics.add.existing(this);

        //2. Physics Rules
        this.setCollideWorldBounds(true);

        //Shrink the hitbox slightly so it feels fair when attacking
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(24, 24);
    }

    //The scene calls this every frame. The enemy acts autonomously(apne aap se)
    update() {
        //safety check- if the enemy or player is destroyed do nothing
        if(!this.active || !this.target || !this.target.active) {
            this.setVelocity(0);
            return;
        }

        //Ai- Homing missile logic by phaser's built in method
        this.scene.physics.moveToObject(this, this.target, this.speed);
    }

    //Public method so other things(like a sword hit) can damage it
    public takeDamage(amount: number): boolean {
        this.hp -= amount;

        //visual feedback
        this.setTint(0xff0000);
        this.scene.time.delayedCall(150, () => {
            if(this.active) this.clearTint();
        });

        //Death Logic
        if(this.hp <= 0) {
            this.die();
            return true; //return true if the hit killed
        }

        return false; // return false if it survived
    }

    private die() {
    // In the next step, we will use the EventBus here to announce: "AN ENEMY DIED! DROP GOLD!"
    // But for now, we just destroy the sprite to remove it from the game.
    this.destroy();
  }
}