'use client';

import { useGameStore } from '../store/useGameStore';

export default function DialogueBox() {
  const { isDialogueOpen, dialogueLines, currentLineIndex } = useGameStore();

  // If nobody is talking, don't draw the box at all
  if (!isDialogueOpen) return null; 

  return (
    // We position this absolute at the bottom of the screen
    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-3/4 max-w-3xl bg-slate-900/95 border-4 border-slate-300 text-white p-6 rounded-lg shadow-2xl pointer-events-auto">
      
      {/* The Dialogue Text */}
      <p className="text-xl font-serif leading-relaxed tracking-wide">
        {dialogueLines[currentLineIndex]}
      </p>
      
      {/* The Blinking "Press E" prompt */}
      <div className="absolute bottom-2 right-4 text-sm text-yellow-400 animate-pulse font-bold mt-4">
        Press 'E' to continue ▼
      </div>
    </div>
  );
}