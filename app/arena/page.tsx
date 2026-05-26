"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import HUD from "@/components/ui/HUD";
import CodeTerminal from "@/components/ui/CodeTerminal";

// Import Canvas with SSR disabled to prevent WebGL compilation errors on server
const GameCanvas = dynamic(() => import("@/components/game/GameCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#030307] rounded-2xl flex items-center justify-center border border-zinc-900">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-mono text-emerald-400 text-xs tracking-wider animate-pulse uppercase">
          Initializing WebGL Context...
        </p>
      </div>
    </div>
  ),
});

export default function ArenaPage() {
  const { gamePhase, startGame, resetGame, playerHP, bossHP, roundTimer } = useGameStore();

  // Initialize the game session when entering the page
  useEffect(() => {
    startGame("arena");
    return () => resetGame();
  }, [startGame, resetGame]);

  return (
    <main className="w-screen h-screen flex flex-col p-4 bg-[#040409] text-zinc-100 overflow-hidden font-sans">
      
      {/* Top Header Row */}
      <header className="flex justify-between items-center pb-3 border-b border-zinc-900">
        <div className="flex items-center gap-3 font-mono">
          <div className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold rounded">
            LIVE DEPLOY
          </div>
          <span className="text-zinc-500 text-sm">|</span>
          <span className="text-sm font-bold tracking-wider uppercase text-zinc-300">
            Syntax Terror: Production Arena
          </span>
        </div>
        
        <Link href="/">
          <button className="px-4 py-1.5 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 rounded-lg text-xs font-mono transition-colors cursor-pointer">
            ← ESCAPE TO MENU
          </button>
        </Link>
      </header>

      {/* Main Workspace Workspace Layout */}
      <div className="flex-1 flex gap-4 min-h-0 mt-4 relative">
        
        {/* Left Side: 3D Viewport with HUD overlay */}
        <section className="flex-1 relative bg-zinc-950/40 border border-zinc-900 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
          <div className="absolute top-3 left-3 bg-zinc-950/90 border border-zinc-800 text-[10px] text-zinc-500 font-mono px-2 py-0.5 rounded z-30 uppercase tracking-widest pointer-events-none">
            WORKSPACE_CAMERA_01
          </div>
          
          {/* Canvas Render */}
          <div className="w-full h-full flex-1 relative">
            {gamePhase === "arena" && <GameCanvas />}
            <HUD />
          </div>
        </section>

        {/* Right Side: CodeTerminal & Info Panel */}
        <aside className="w-96 flex flex-col gap-4 shrink-0">
          {/* The Terminal */}
          <div className="flex-1 min-h-0">
            <CodeTerminal />
          </div>

          {/* Reference Info Card */}
          <div className="glass-panel border-zinc-800/40 rounded-2xl p-4 font-mono">
            <h3 className="text-xs font-bold text-zinc-400 border-b border-zinc-800 pb-2 mb-2 uppercase tracking-widest">
              Time Complexity Info:
            </h3>
            <ul className="text-[10px] text-zinc-500 flex flex-col gap-2">
              <li className="flex justify-between items-center">
                <span className="text-emerald-400">O(1) Constant</span>
                <span className="text-zinc-400">100 Dmg (Slash)</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-cyan-400">O(log N) Log</span>
                <span className="text-zinc-400">75 Dmg (Swift)</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-blue-400">O(N) Linear</span>
                <span className="text-zinc-400">50 Dmg (Strike)</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-rose-500">O(N²) Quadratic</span>
                <span className="text-zinc-400">10 Dmg + Self Stress</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Screen Modals: Victory & Defeat screens */}
      <AnimatePresence>
        {gamePhase === "gameover" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center gap-6"
          >
            <div className="text-center flex flex-col gap-2">
              <h2 className="text-5xl font-black text-rose-500 tracking-wider font-mono animate-pulse">
                💀 GAME OVER 💀
              </h2>
              <p className="text-zinc-400 font-mono text-sm uppercase tracking-widest mt-2 max-w-sm mx-auto leading-relaxed">
                {roundTimer <= 0 
                  ? "Deadline terlewati! Bug monster spaghetti code berhasil masuk production."
                  : "Kewarasan lu habis akibat stress memikirkan nested loop O(N^2)!"}
              </p>
            </div>

            <div className="flex gap-4 font-mono text-xs">
              <button
                onClick={() => startGame("arena")}
                className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl cursor-pointer select-none transition-all shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:scale-105 active:scale-95"
              >
                TRY AGAIN 🔄
              </button>
              <Link href="/">
                <button className="px-6 py-3 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 rounded-xl cursor-pointer transition-all">
                  MAIN MENU 🏠
                </button>
              </Link>
            </div>
          </motion.div>
        )}

        {gamePhase === "victory" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center gap-6"
          >
            <div className="text-center flex flex-col gap-2">
              <h2 className="text-5xl font-black text-emerald-400 tracking-wider font-mono animate-bounce">
                🎉 DEPLOYED SUCCESS 🎉
              </h2>
              <p className="text-zinc-400 font-mono text-sm uppercase tracking-widest mt-2 max-w-sm mx-auto leading-relaxed">
                Mantap! Bug monster berhasil dikalahkan dengan clean code O(1) lu. Waktunya login ML!
              </p>
            </div>

            <div className="flex gap-4 font-mono text-xs">
              <button
                onClick={() => startGame("arena")}
                className="px-6 py-3 bg-emerald-500 text-zinc-950 font-bold rounded-xl cursor-pointer select-none transition-all shadow-[0_0_20px_rgba(74,222,128,0.3)] hover:scale-105 active:scale-95"
              >
                PLAY AGAIN 🔄
              </button>
              <Link href="/">
                <button className="px-6 py-3 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 rounded-xl cursor-pointer transition-all">
                  MAIN MENU 🏠
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
