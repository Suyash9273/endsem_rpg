'use client';

import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';

export default function DialogueBox() {
  const { gameState, dialogueLines, currentLineIndex, advanceDialogue } = useGameStore();

  // --- NEW: REACT KEYBOARD LISTENER ---
// --- UPDATED: REACT KEYBOARD LISTENER ---
  useEffect(() => {
    if (gameState !== 'DIALOGUE') return;

    // 1. Change the event type to KeyboardEvent
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'e' || event.key === 'E') {
        advanceDialogue();
      }
    };

    // 2. Listen for 'keyup' instead of 'keydown'
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      // 3. Remove 'keyup' on cleanup
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, advanceDialogue]);

  // ------------------------------------

  if (gameState !== 'DIALOGUE') return null; 

  return (
    <div 
      onClick={advanceDialogue}
      className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-3/4 max-w-3xl bg-slate-900/95 border-4 border-slate-300 hover:border-slate-100 transition-colors text-white p-6 rounded-lg shadow-2xl pointer-events-auto cursor-pointer z-50"
    >
      <p className="text-xl font-serif leading-relaxed tracking-wide">
        {dialogueLines[currentLineIndex]}
      </p>
      
      <div className="absolute bottom-2 right-4 text-sm text-yellow-400 animate-pulse font-bold mt-4">
        Press 'E' or Click to continue ▼
      </div>
    </div>
  );
}