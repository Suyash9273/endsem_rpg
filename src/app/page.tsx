'use client';

import dynamic from 'next/dynamic';
import HUD from '../components/HUD';
import DialogueBox from '../components/DialogueBox';
import ShopUI from '../components/ShopUI'; // <-- IMPORT THIS

const PhaserGame = dynamic(() => import('../components/PhaserGame'), { ssr: false });

export default function Home() {
  return (
    <main className="relative flex h-screen w-screen items-center justify-center bg-gray-900">
      <PhaserGame />
      <HUD />
      <DialogueBox />
      <ShopUI /> {/* <-- ADD THIS HERE */}
    </main>
  );
}