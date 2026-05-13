import { useEffect, useRef } from 'react';
import { createGame } from './Game/Game';
import { Ghost, Eye, Radio, ShieldAlert } from 'lucide-react';

export default function App() {
  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (gameRef.current) {
      const game = createGame('game-container');
      return () => {
        game.destroy(true);
      };
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] font-mono selection:bg-red-900 flex flex-col items-center justify-center p-4">
      <header className="w-full max-w-4xl mb-6 flex items-baseline justify-between border-b border-red-900 pb-2">
        <h1 className="text-3xl font-black tracking-tighter text-red-600 flex items-center gap-2">
          <Ghost className="w-8 h-8 animate-pulse" />
          CORRIDORS OF SILENCE
        </h1>
        <div className="text-xs text-red-800 uppercase tracking-widest flex gap-4">
          <span className="flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> SECURITY BREACH</span>
          <span className="flex items-center gap-1 animate-pulse"><Radio className="w-3 h-3" /> LIVE SIGNAL</span>
        </div>
      </header>

      <main className="relative group cursor-none">
        <div 
          id="game-container" 
          ref={gameRef} 
          className="border-4 border-red-950 shadow-[0_0_50px_rgba(127,29,29,0.3)] rounded-sm overflow-hidden bg-black"
        />
        
        {/* Immersive HUD Accents */}
        <div className="absolute -top-2 -left-2 w-8 h-8 border-t-2 border-l-2 border-red-600" />
        <div className="absolute -top-2 -right-2 w-8 h-8 border-t-2 border-r-2 border-red-600" />
        <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-2 border-l-2 border-red-600" />
        <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-2 border-r-2 border-red-600" />
      </main>

      <footer className="w-full max-w-4xl mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-[10px] opacity-40 uppercase tracking-widest">
        <div className="p-4 border border-zinc-900 rounded bg-[#0a0a0a]">
          <h3 className="font-bold mb-2 text-zinc-500 flex items-center gap-2 underline">
            <Eye className="w-3 h-3" /> Visual Protocols
          </h3>
          <p>Flashlight range is limited. SANITY PILLS provide temporary relief from the darkness. Avoid unnecessary exposure.</p>
        </div>
        <div className="p-4 border border-zinc-900 rounded bg-[#0a0a0a]">
          <h3 className="font-bold mb-2 text-zinc-500 flex items-center gap-2 underline">
            <Radio className="w-3 h-3" /> Acoustic Safety
          </h3>
          <p>Running generates excessive noise. High noise levels expand the detection radius of automated security units.</p>
        </div>
        <div className="p-4 border border-zinc-900 rounded bg-[#0a0a0a]">
          <h3 className="font-bold mb-2 text-zinc-500 flex items-center gap-2 underline">
            <ShieldAlert className="w-3 h-3" /> Evacuation
          </h3>
          <p>Locate the BLUE STAIRS to proceed to the next sub-level. Total floor count: 3.</p>
        </div>
      </footer>
      
      <div className="mt-8 text-[10px] opacity-20 text-center">
        CONTROLS: WASD / ARROWS TO MOVE | SHIFT TO SPRINT | ESCAPE THE DEPTHS
      </div>
    </div>
  );
}
