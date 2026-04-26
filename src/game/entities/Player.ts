import * as Phaser from 'phaser'

export class Player extends Phaser.Physics.Arcade.Sprite {
    //Private variables: Our scene doesn't need to know about them
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private wasd!: any;
    private spaceKey!: Phaser.Input.Keyboard.Key;
    public facingDirection: string = 'down';
    public isAttacking: boolean = false;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        // 'super' calls the constructor of the parent Sprite class, initializing the artwork
        super(scene, x, y, 'player_art');

        //1. Register this object with the Scene's rendering and physics engine
        scene.add.existing(this);
        scene.physics.add.existing(this);

        //2. Setting up personal physics rules
        this.setCollideWorldBounds(true);//prevents the player from going outside map

        //Shrinking the physical hitbox so it's only around player's feet
        //This allows the player's head to visually overlap walls, creating a fake 3D depth effect
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(20, 20);
        body.setOffset(6, 28);

        // 3. Setup personal input listeners
        if (scene.input.keyboard) {
            this.cursors = scene.input.keyboard.createCursorKeys();
            this.wasd = scene.input.keyboard.addKeys({
                up: Phaser.Input.Keyboard.KeyCodes.W,
                down: Phaser.Input.Keyboard.KeyCodes.S,
                left: Phaser.Input.Keyboard.KeyCodes.A,
                right: Phaser.Input.Keyboard.KeyCodes.D
            });
            this.spaceKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        }
    }

    update() {
    // If attacking, freeze in place
    if (this.isAttacking) return; 

    const speed = 160;
    let isMoving = false;
    this.setVelocity(0); // Reset velocity every frame

    // Movement Logic
    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.setVelocityX(-speed);
      this.anims.play('walk-left', true);
      this.facingDirection = 'left';
      isMoving = true;
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.setVelocityX(speed);
      this.anims.play('walk-right', true);
      this.facingDirection = 'right';
      isMoving = true;
    }

    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      this.setVelocityY(-speed);
      this.facingDirection = 'up';
      isMoving = true;
    } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
      this.setVelocityY(speed);
      this.facingDirection = 'down';
      isMoving = true;
    }

    // Math optimization: Prevent moving 1.4x faster when pressing diagonal keys
    if (this.body && this.body.velocity.x !== 0 && this.body.velocity.y !== 0) {
      this.body.velocity.normalize().scale(speed);
    }

    // Idle animation
    if (!isMoving) {
      this.anims.play('idle', true);
    }

    // Listen for attack
    if (Phaser.Input.Keyboard.JustDown(this.spaceKey) && !this.isAttacking) {
      this.performAttack();
    }
  }

  private performAttack() {
    this.isAttacking = true;
    this.setVelocity(0);
    
    // We will wire up the EventBus and the Sword Hitbox in the next steps!
    // For now, we just lock the player in the attack state for 200ms.
    this.scene.time.delayedCall(200, () => {
      this.isAttacking = false;
    });
  }
}