'use client';

import { useGameStore } from '../store/useGameStore';

export default function ShopUI() {
  const { isShopOpen, closeShop, gold, inventory, buyItem } = useGameStore();

  if (!isShopOpen) return null;

  return (
    // A dark, semi-transparent background overlay to focus on the shop
    <div className="absolute top-0 left-0 w-full h-full bg-black/80 flex items-center justify-center pointer-events-auto z-50">
      
      {/* The Shop Window */}
      <div className="bg-slate-800 border-4 border-yellow-600 rounded-xl p-6 w-[500px] text-white shadow-2xl relative">
        
        {/* Close Button in top right */}
        <button 
          onClick={closeShop} 
          className="absolute top-2 right-4 text-gray-400 hover:text-white font-bold text-xl"
        >
          X
        </button>

        <h2 className="text-3xl font-bold mb-4 text-yellow-500 border-b-2 border-slate-600 pb-2">Wandering Merchant</h2>
        
        <p className="mb-4 text-lg">"Got some rare items on sale, traveler. You have <span className="text-yellow-400 font-bold">{gold} Gold</span>."</p>

        {/* The Items for Sale */}
        <div className="space-y-3 mb-6">
          {/* Item 1: Health Potion */}
          <div className="flex justify-between items-center bg-slate-700 p-3 rounded">
            <span>❤️ Health Potion</span>
            <button 
              onClick={() => buyItem('Health Potion', 10)}
              className={`px-4 py-2 rounded font-bold ${gold >= 10 ? 'bg-green-600 hover:bg-green-500' : 'bg-gray-500 cursor-not-allowed'}`}
            >
              10 Gold
            </button>
          </div>

          {/* Item 2: Iron Sword */}
          <div className="flex justify-between items-center bg-slate-700 p-3 rounded">
            <span>🗡️ Iron Sword</span>
            <button 
              onClick={() => buyItem('Iron Sword', 30)}
              className={`px-4 py-2 rounded font-bold ${gold >= 30 ? 'bg-green-600 hover:bg-green-500' : 'bg-gray-500 cursor-not-allowed'}`}
            >
              30 Gold
            </button>
          </div>
        </div>

        {/* The Player's Inventory Display */}
        <div className="border-t-2 border-slate-600 pt-4">
          <h3 className="text-xl text-gray-300 mb-2">Your Inventory:</h3>
          <div className="bg-slate-900 p-3 rounded min-h-[60px] text-sm text-gray-400">
            {inventory.length === 0 ? "Your pockets are empty..." : inventory.join(', ')}
          </div>
        </div>

      </div>
    </div>
  );
}