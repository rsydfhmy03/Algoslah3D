"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-[#040409] text-zinc-100 p-6 overflow-hidden relative">
      {/* Background glowing gradients */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-emerald-500/10 blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[350px] h-[350px] rounded-full bg-rose-500/5 blur-[100px] pointer-events-none"></div>
      
      {/* Scanline CRT overlay */}
      <div className="absolute inset-0 pointer-events-none scanline z-10 opacity-15"></div>

      <div className="max-w-md w-full flex flex-col gap-10 items-center text-center z-20">
        
        {/* Tech Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-1.5"
        >
          <div className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase border border-emerald-500/30 px-3 py-1 rounded-full bg-emerald-950/20">
            System V1.0.5 // Stable Compile
          </div>
        </motion.div>

        {/* Glitch Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
          className="flex flex-col"
        >
          <h1 
            data-text="SYNTAX TERROR"
            className="glitch-text text-5xl font-black font-mono leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-400 select-none relative"
          >
            SYNTAX TERROR
          </h1>
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest mt-3">
            3D Action-Typing Survival (Mode WNI)
          </p>
        </motion.div>

        {/* Description Panel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="glass-panel border-zinc-800/50 rounded-2xl p-5 text-sm text-zinc-400 leading-relaxed font-mono"
        >
          Selamat datang di Tech Winter. Kantor malam hari redup, bug monster spaghetti code meneror, dan HP (Kewarasan) lu menipis dikejar deadline. Solusinya? Tulis algoritma JavaScript/PHP dengan kompleksitas Big O terbaik!
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="flex flex-col gap-3 w-full"
        >
          <Link href="/arena" className="w-full">
            <button className="w-full py-4 bg-emerald-500 text-zinc-950 font-bold rounded-xl shadow-[0_0_20px_rgba(74,222,128,0.3)] hover:shadow-[0_0_30px_rgba(74,222,128,0.5)] hover:bg-emerald-400 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer font-mono tracking-wider text-sm flex items-center justify-center gap-2">
              <span>⚔️ MASUK ARENA (COMBAT)</span>
            </button>
          </Link>

          <Link href="/dojo" className="w-full">
            <button className="w-full py-4 border border-zinc-800 bg-zinc-950/40 text-zinc-400 font-medium rounded-xl hover:text-zinc-200 hover:bg-zinc-900/60 hover:border-zinc-700 active:scale-[0.99] transition-all cursor-pointer font-mono text-sm">
              📚 THE DOJO (VISUALISASI SORTING)
            </button>
          </Link>
        </motion.div>

        {/* Footer info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="flex flex-col gap-1 text-[10px] text-zinc-600 font-mono"
        >
          <div>TARGET CLIENT: CHROME / SAFARI // NEXT.JS + THREE.JS</div>
          <div>CREATED BY ANTIGRAVITY AI // DESIGN PREMIUM</div>
        </motion.div>
      </div>
    </main>
  );
}
