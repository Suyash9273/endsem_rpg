import { create } from 'zustand';
import { persist } from 'zustand/middleware';

//1. Define the states in which our game can be in..
export type GameStateEnum = 'EXPLORING' | 'DIALOGUE' | 'SHOP' | 'CUTSCENE';

interface GameState {
  //core saved data---
  hp: number;
  maxHp: number;
  gold: number;
  inventory: string[];

  //quest saved data---
  activeQuests: string[];
  completedQuests: string[];
  questProgress: Record<string, number>; // a dict mapping quest id's to their current progress number

  //volatile ui data(does not get saved)---
  gameState: GameStateEnum;
  dialogueLines: string[];
  currentLineIndex: number;

  //actions---
  setHp: (hp: number) => void;
  addGold: (amount: number) => void;
  setGameState: (newState: GameStateEnum) => void;
  openDialogue: (lines: string[]) => void;
  advanceDialogue: () => void;
  openShop: () => void;
  closeShop: () => void;
  buyItem: (itemName: string, cost: number) => void;

  //quest actions---
  startQuest: (questId: string) => void;
  completeQuest: (questId: string) => void;
  // Now we specifically say WHICH quest is progressing, and by how much
  updateQuestProgress: (questId: string, amount: number) => void;
}

//2. Creating the store with 'persist' middleware
export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      //initial core data
      hp: 100,
      maxHp: 100,
      gold: 0,
      inventory: [],

      //initial quest data
      activeQuests: [],
      completedQuests: [],
      questProgress: {},

      //initial UI data
      gameState: 'EXPLORING',
      dialogueLines: [],
      currentLineIndex: 0,

      //Actions
      setHp: (hp) =>
        set((state) => ({
          // Clamp HP between 0 and maxHp
          hp: Math.max(0, Math.min(hp, state.maxHp)),
        })),

      addGold: (amount) =>
        set((state) => ({ gold: state.gold + amount })),

      //Generic state changer for future expansions
      setGameState: (newState) => set({ gameState: newState }),

      // --- SAFETY GUARD: Only open dialogue if we are currently exploring ---
      openDialogue: (lines) =>
        set((state) => {
          if (state.gameState !== 'EXPLORING') return state;
          return {
            gameState: 'DIALOGUE',
            dialogueLines: lines,
            currentLineIndex: 0,
          };
        }),

      advanceDialogue: () =>
        set((state) => {
          if (state.currentLineIndex < state.dialogueLines.length - 1) {
            //conversation is still going
            return {
              currentLineIndex: state.currentLineIndex + 1,
            };
          } else {
            //after conversation is over, return to exploring
            return {
              gameState: 'EXPLORING',
              dialogueLines: [],
              currentLineIndex: 0,
            };
          }
        }),

      //shop actions
      // --- SAFETY GUARD: Only open shop if we are currently exploring ---
      openShop: () =>
        set((state) => {
          if (state.gameState !== 'EXPLORING') return state;
          return { gameState: 'SHOP' };
        }),

      closeShop: () => set({ gameState: 'EXPLORING' }),

      //Buy Logic
      buyItem: (itemName, cost) =>
        set((state) => {
          // --- SAFETY GUARD: Only allow buying inside SHOP state ---
          if (state.gameState !== 'SHOP') return state;

          if (state.gold >= cost) {
            return {
              gold: state.gold - cost,
              inventory: [...state.inventory, itemName],
            };
          }
          return state;
        }),

      //start quest along with safety of preventing duplicate quests
      startQuest: (questId) =>
        set((state) => {
          if (state.activeQuests.includes(questId)) return state;

          return {
            activeQuests: [...state.activeQuests, questId],
            // Initialize this specific quest's progress to 0
            questProgress: { ...state.questProgress, [questId]: 0 },
          };
        }),

      //quest completion along with only completion if quest is active check
      completeQuest: (questId) =>
        set((state) => {
          if (!state.activeQuests.includes(questId)) return state;

          const newProgress = { ...state.questProgress };
          delete newProgress[questId];

          return {
            activeQuests: state.activeQuests.filter(
              (id) => id !== questId
            ),
            completedQuests: state.completedQuests.includes(questId)
              ? state.completedQuests
              : [...state.completedQuests, questId],
            questProgress: newProgress,
          };
        }),

      //quest update along with only update if active check
      updateQuestProgress: (questId, amount) =>
        set((state) => {
          if (!state.activeQuests.includes(questId)) return state;

          return {
            questProgress: {
              ...state.questProgress,
              // Grab the current progress (or 0 if it somehow doesn't exist), and add the amount
              [questId]:
                (state.questProgress[questId] || 0) + amount,
            },
          };
        }),
    }),

    {
      //3. Persistence configuration
      name: 'rpg-save-data', // the physical file-name saved in the browser

      //partialize: it lets us choose exactly what gets saved
      /**we want to save the gold and hp, but we do not want to save the
      fact that they were mid conversation ('Dialogue'). If they refresh, they
      should wake up in 'Exploring' state with their saved stats...
       */
      partialize: (state) => ({
        hp: state.hp,
        maxHp: state.maxHp,
        gold: state.gold,
        inventory: state.inventory,
        activeQuests: state.activeQuests,
        completedQuests: state.completedQuests,
        questProgress: state.questProgress,
      }),
    }
  )
);