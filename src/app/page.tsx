'use client';

import dynamic from 'next/dynamic';
import HUD from '../components/HUD';
import DialogueBox from '../components/DialogueBox';
import ShopUI from '../components/ShopUI';

// 1. We already safely quarantined the game here...
const PhaserGame = dynamic(() => import('../components/PhaserGame'), { ssr: false });

// 2. NEW: We must also quarantine the EventBridge because it imports Phaser's EventBus!
const EventBridge = dynamic(() => import('../components/EventBridge'), { ssr: false });

export default function Home() {
  return (
    <main className="relative flex h-screen w-screen items-center justify-center bg-gray-900">
      <PhaserGame />
      <HUD />
      <DialogueBox />
      <ShopUI />
      <EventBridge /> {/* Now this is perfectly safe to render */}
    </main>
  );
}