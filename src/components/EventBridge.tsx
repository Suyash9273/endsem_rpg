'use client';

import { useEffect } from 'react';
import { EventBus, GameEvents } from '../game/managers/EventBus';
import { useGameStore } from '../store/useGameStore';
import { DIALOGUE_DATA } from '../data/dialogue';

export default function EventBridge() {
  const { openDialogue, openShop } = useGameStore();

  useEffect(() => {
    // 1. Define what to do when we hear the broadcast
    const handleZoneEnter = (interactionType: string) => {
      console.log("Radio received:", interactionType); // For debugging
      
      if (interactionType === 'ELDER') {
        openDialogue(DIALOGUE_DATA.TOWN_ELDER_INTRO);
      } else if (interactionType === 'MERCHANT') {
        openShop();
      }
    };

    // 2. Tune the radio to the right frequency
    EventBus.on(GameEvents.PLAYER_ENTERED_ZONE, handleZoneEnter);

    // 3. Cleanup: If the player leaves the webpage, turn off the radio
    return () => {
      EventBus.off(GameEvents.PLAYER_ENTERED_ZONE, handleZoneEnter);
    };
  }, [openDialogue, openShop]);

  // This component doesn't render any HTML. It is completely invisible!
  return null; 
}