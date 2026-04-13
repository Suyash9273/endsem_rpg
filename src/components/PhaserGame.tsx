'use client'; // 1. Tells Next.js to ONLY run this in the browser

import { useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import { MainScene } from '../game/MainScene';

export default function PhaserGame() {
  // 2. We use a 'ref' to keep track of the game instance so we don't accidentally create two games
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    // 3. If the game is already running, don't start another one
    if (gameRef.current) return;

    // 4. Configure our Phaser game
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: 'game-container', // This matches the ID of the <div> below
      scene: [MainScene],       // We tell it to run our MainScene
      physics: {
        default: 'arcade',
        arcade: {
          debug: true,          // We will turn this on so we can see hitboxes later!
        },
      },
    };

    // 5. Start the game
    gameRef.current = new Phaser.Game(config);

    // 6. Cleanup function: If we leave the webpage, destroy the game to save memory
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  // 7. This is the HTML container where Phaser will inject the game canvas
  return <div id="game-container" className="flex justify-center items-center w-full h-full" />;
}