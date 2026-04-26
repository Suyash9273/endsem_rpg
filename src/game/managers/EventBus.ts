import * as Phaser from 'phaser';
//This is our global "Radio Tower"
//Any file in our entire project can import this and use it to broadcast or listen to events.
export const EventBus = new Phaser.Events.EventEmitter();

// We define our exact radio frequencies (Event Names) here as a dictionary
// This prevents us from ever making a typo like 'player-entered' in one file and 'player_entered' in another
export const GameEvents = {
    PLAYER_ENTERED_ZONE: 'player-entered-zone',
    PLAYER_EXITED_ZONE: 'player-exited-zone',
    ENEMY_KILLED: 'enemy-killed',
}