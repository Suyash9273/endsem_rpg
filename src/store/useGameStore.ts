import { create } from 'zustand';

interface GameState {
  hp: number;
  maxHp: number;
  gold: number;
  setHp: (hp: number) => void;
  addGold: (amount: number) => void;

  isDialogueOpen: boolean;
  dialogueLines: string[];
  currentLineIndex: number;
  openDialogue: (lines: string[]) => void;
  advanceDialogue: () => void;

  // --- NEW INVENTORY & SHOP STATE ---
  inventory: string[];       // Array of items the player owns
  isShopOpen: boolean;       // Is the shop menu currently visible?
  openShop: () => void;
  closeShop: () => void;
  buyItem: (itemName: string, cost: number) => void; // Handles buying logic
}

//the create is from zustand...
export const useGameStore = create<GameState>((set) => ({
  hp: 100, maxHp: 100, gold: 0,
  setHp: (hp) => set({ hp }),
  addGold: (amount) => set((state) => ({ gold: state.gold + amount })),

  isDialogueOpen: false, dialogueLines: [], currentLineIndex: 0,
  openDialogue: (lines) => set({ isDialogueOpen: true, dialogueLines: lines, currentLineIndex: 0 }),
  advanceDialogue: () => set((state) => {
    if (state.currentLineIndex < state.dialogueLines.length - 1) return { currentLineIndex: state.currentLineIndex + 1 };
    else return { isDialogueOpen: false, dialogueLines: [], currentLineIndex: 0 };
  }),

  // --- NEW INVENTORY & SHOP ACTIONS ---
  inventory: [],
  isShopOpen: false,
  openShop: () => set({ isShopOpen: true }),
  closeShop: () => set({ isShopOpen: false }),
  
  // The Buy Logic: Only buy if you have enough gold!
  buyItem: (itemName, cost) => set((state) => {
    if (state.gold >= cost) {
      return { 
        gold: state.gold - cost, 
        inventory: [...state.inventory, itemName] // Add new item to the array
      };
    }
    return state; // Do nothing if not enough gold
  }),
}));