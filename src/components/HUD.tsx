'use client';

import { useGameStore } from '../store/useGameStore';

export default function HUD() {
  // 1. Tell the UI to listen to our Zustand brain
  const { hp, maxHp, gold } = useGameStore();
  
  // 2. Calculate the health bar width (e.g., 50 / 100 = 50%)
  const hpPercentage = Math.max(0, (hp / maxHp) * 100);

  return (
    // 'absolute pointer-events-none' ensures the UI sits ON TOP of the game without blocking your mouse clicks!
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-4">
      
      {/* Top Left Corner */}
      <div className="flex flex-col gap-2">
        
        {/* Health Bar Container */}
        <div className="w-64 h-6 bg-gray-800 border-2 border-white rounded-md overflow-hidden relative">
          
          {/* The Red Fill (Notice how width uses our percentage calculation!) */}
          <div
            className="h-full bg-red-600 transition-all duration-300 ease-out"
            style={{ width: `${hpPercentage}%` }}
          />
          
          {/* The Text Label */}
          <span className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-white text-xs font-bold drop-shadow-md">
            {hp} / {maxHp} HP
          </span>
        </div>

        {/* Gold Display */}
        <div className="text-yellow-400 font-bold text-xl drop-shadow-md">
          Gold: {gold}
        </div>
      </div>
    </div>
  );
}