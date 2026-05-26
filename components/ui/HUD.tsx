"use client";

import React, { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";
import { motion, AnimatePresence } from "framer-motion";

export default function HUD() {
  const {
    playerHP,
    bossHP,
    roundTimer,
    lastBigO,
    lastDamage,
    lastRoast,
    isQTEActive,
    qteProgress,
    tapQTE,
    tickTimer,
    gamePhase,
    resetGame,
  } = useGameStore();

  // Run the tick countdown timer every second
  useEffect(() => {
    if (gamePhase !== "arena") return;

    const timer = setInterval(() => {
      tickTimer();
    }, 1000);

    return () => clearInterval(timer);
  }, [gamePhase, tickTimer]);

  // Format timer seconds into MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Helper to color evaluate tags
  const getBigOColor = (bigO: string) => {
    if (bigO === "O(1)") return "text-emerald-400 border-emerald-500/40 bg-emerald-950/30";
    if (bigO === "O(log N)") return "text-cyan-400 border-cyan-500/40 bg-cyan-950/30";
    if (bigO === "O(N)") return "text-blue-400 border-blue-500/40 bg-blue-950/30";
    if (bigO === "O(N log N)") return "text-amber-400 border-amber-500/40 bg-amber-950/30";
    return "text-rose-500 border-rose-500/40 bg-rose-950/30";
  };

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-6">
      {/* Top Bar: Stats & HP Bars */}
      <div className="flex justify-between items-start w-full gap-6">
        {/* Player Sanity Bar */}
        <div className="glass-panel border-emerald-500/10 px-4 py-3 rounded-xl flex flex-col gap-1 w-64 pointer-events-auto shadow-lg">
          <div className="flex justify-between items-center text-xs font-mono text-emerald-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              KEWARASAN (SANITY)
            </span>
            <span className="font-bold">{playerHP}%</span>
          </div>
          <div className="w-full h-3 bg-zinc-950/80 rounded-full border border-emerald-500/20 overflow-hidden p-[2px]">
            <motion.div
              className={`h-full rounded-full ${
                playerHP > 50 
                  ? "bg-gradient-to-r from-emerald-500 to-green-400" 
                  : playerHP > 20 
                    ? "bg-gradient-to-r from-amber-500 to-yellow-400" 
                    : "bg-gradient-to-r from-rose-600 to-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
              }`}
              initial={{ width: "100%" }}
              animate={{ width: `${playerHP}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Center Countdown Timer */}
        <div className="glass-panel border-zinc-500/10 px-6 py-2.5 rounded-full flex flex-col items-center justify-center font-mono pointer-events-auto">
          <div className="text-[10px] text-zinc-500 uppercase tracking-widest leading-none">
            Deadline
          </div>
          <div className={`text-2xl font-bold tracking-wider ${roundTimer <= 20 ? "text-rose-500 animate-ping font-extrabold" : "text-zinc-200"}`}>
            {formatTime(roundTimer)}
          </div>
        </div>

        {/* Boss HP Bar */}
        <div className="glass-panel border-rose-500/10 px-4 py-3 rounded-xl flex flex-col gap-1 w-64 pointer-events-auto shadow-lg text-right">
          <div className="flex justify-between items-center text-xs font-mono text-rose-400">
            <span className="font-bold">{bossHP}%</span>
            <span className="flex items-center gap-1.5">
              SPAGHETTI CODE (BUG)
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            </span>
          </div>
          <div className="w-full h-3 bg-zinc-950/80 rounded-full border border-rose-500/20 overflow-hidden p-[2px]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-l from-rose-600 to-red-400"
              initial={{ width: "100%" }}
              animate={{ width: `${bossHP}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      {/* Middle: AI Evaluation Roast Overlay */}
      <div className="flex flex-col items-center justify-center flex-1">
        <AnimatePresence>
          {lastBigO && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className="glass-panel border-zinc-800/40 p-5 rounded-2xl max-w-md w-full flex flex-col items-center text-center gap-3 pointer-events-auto shadow-2xl mt-12"
            >
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 font-mono text-sm border rounded-full font-bold uppercase ${getBigOColor(lastBigO)}`}>
                  {lastBigO}
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  {lastDamage > 0 ? `🔥 -${lastDamage} HP Bos` : "❌ Gak Ngaruh"}
                </span>
              </div>
              <p className="font-mono text-xs italic text-zinc-300 leading-relaxed">
                "{lastRoast}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom area reserved for Terminal (we provide overlay spacing here) */}
      <div className="h-4"></div>

      {/* QTE (Quick Time Event) Gym Break Fullscreen Mash Overlay */}
      <AnimatePresence>
        {isQTEActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col items-center justify-center gap-6 pointer-events-auto"
          >
            <motion.div 
              animate={{ scale: [1, 1.05, 1] }} 
              transition={{ repeat: Infinity, duration: 1.2 }}
              className="text-center flex flex-col gap-2"
            >
              <h2 className="text-3xl font-extrabold text-amber-400 tracking-wider font-mono">
                🏋️ GYM BREAK! 🏋️
              </h2>
              <p className="text-zinc-400 text-xs font-mono uppercase tracking-widest">
                HP Kritis! Angkat Barbell biar Waras Lagi!
              </p>
            </motion.div>

            {/* QTE Progress bar */}
            <div className="w-72 h-4 bg-zinc-900 border border-amber-500/30 rounded-full p-[2px] overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full"
                animate={{ width: `${qteProgress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>

            {/* Mash Button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={tapQTE}
              className="w-24 h-24 rounded-full bg-amber-500 text-zinc-950 font-mono font-extrabold text-sm border-4 border-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center justify-center cursor-pointer select-none active:bg-amber-600 active:border-amber-400 transition-colors uppercase leading-none"
            >
              TAP TAP!
            </motion.button>
            <p className="text-[10px] text-zinc-500 font-mono">
              Tips: Tap cepat tombol di atas untuk mengisi ulang Sanity Bar.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
