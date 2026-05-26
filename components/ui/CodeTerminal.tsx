"use client";

import React, { useState } from "react";
import { useGameStore } from "@/store/gameStore";

const JS_SNIPPETS = {
  o1: `// O(1) - Constant Time Lookup
const cache = { "memory_leak": "fixed", "bug": "killed" };
return cache["bug"];`,
  on: `// O(N) - Linear Time Loop
let processed = 0;
for (let i = 0; i < 1000; i++) {
  processed += i;
}
return processed;`,
  on2: `// O(N^2) - Quadratic Time (SLUGGISH!)
let operations = 0;
for (let i = 0; i < 100; i++) {
  for (let j = 0; j < 100; j++) {
    operations += i * j;
  }
}
return operations;`
};

const PHP_SNIPPETS = {
  o1: `// PHP O(1) - Direct Associative Access
$config = ["db_port" => 3306, "debug" => false];
return $config["db_port"];`,
  on: `// PHP O(N) - Linear Iteration
$sum = 0;
for ($i = 0; $i < 500; $i++) {
    $sum += $i;
}
return $sum;`,
  on2: `// PHP O(N^2) - Nested Loop (STRESS!)
$total = 0;
for ($i = 0; $i < 50; $i++) {
    for ($j = 0; $j < 50; $j++) {
        $total += $i * $j;
    }
}
return $total;`
};

export default function CodeTerminal() {
  const { 
    activeLanguage, 
    changeLanguage, 
    isEvaluating, 
    setEvaluating, 
    setEvalResult 
  } = useGameStore();

  const [code, setCode] = useState(JS_SNIPPETS.o1);

  // Switch snippet templates based on language
  const handleLanguageChange = (lang: "javascript" | "php") => {
    changeLanguage(lang);
    setCode(lang === "javascript" ? JS_SNIPPETS.o1 : PHP_SNIPPETS.o1);
  };

  const loadSnippet = (type: "o1" | "on" | "on2") => {
    if (activeLanguage === "javascript") {
      setCode(JS_SNIPPETS[type]);
    } else {
      setCode(PHP_SNIPPETS[type]);
    }
  };

  const handleExecute = async () => {
    if (isEvaluating || !code.trim()) return;

    setEvaluating(true);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          language: activeLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal mengevaluasi kode");
      }

      const result = await response.json();
      setEvalResult(result.big_o, result.damage, result.roast_msg);
    } catch (err: any) {
      console.error(err);
      setEvalResult("O(N^2)", 10, "Koneksi RTO pas deploy! Terpaksa pake kode lemot.");
    }
  };

  return (
    <div className="glass-panel border-zinc-800/40 rounded-2xl p-4 flex flex-col gap-3 w-full h-full min-h-[300px]">
      {/* Terminal Top bar: Lang & Boilerplate buttons */}
      <div className="flex justify-between items-center border-b border-zinc-800 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          {/* Neon green terminal circle indicator */}
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]"></span>
          <span className="font-mono text-xs text-zinc-400 tracking-wider">TERMINAL_INPUT:</span>
          
          {/* Language toggler */}
          <div className="flex bg-zinc-950/80 border border-zinc-800 p-0.5 rounded-lg text-xs font-mono">
            <button
              onClick={() => handleLanguageChange("javascript")}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                activeLanguage === "javascript"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              JS (Node)
            </button>
            <button
              onClick={() => handleLanguageChange("php")}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                activeLanguage === "php"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              PHP
            </button>
          </div>
        </div>

        {/* Snippet loaders */}
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span className="text-zinc-600">Templates:</span>
          <button
            onClick={() => loadSnippet("o1")}
            className="px-2 py-0.5 border border-emerald-500/20 hover:border-emerald-500/50 hover:bg-emerald-950/20 text-emerald-400 rounded transition-colors cursor-pointer"
          >
            O(1)
          </button>
          <button
            onClick={() => loadSnippet("on")}
            className="px-2 py-0.5 border border-blue-500/20 hover:border-blue-500/50 hover:bg-blue-950/20 text-blue-400 rounded transition-colors cursor-pointer"
          >
            O(N)
          </button>
          <button
            onClick={() => loadSnippet("on2")}
            className="px-2 py-0.5 border border-rose-500/20 hover:border-rose-500/50 hover:bg-rose-950/20 text-rose-400 rounded transition-colors cursor-pointer"
          >
            O(N²)
          </button>
        </div>
      </div>

      {/* Code Textarea editor */}
      <div className="relative flex-1 bg-zinc-950/90 border border-zinc-800 rounded-xl overflow-hidden font-mono text-sm leading-relaxed p-3 shadow-inner">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          disabled={isEvaluating}
          placeholder="// Tulis solusi algoritma backend lu disini..."
          className="w-full h-full bg-transparent text-emerald-400 outline-none resize-none overflow-y-auto placeholder:text-zinc-700 font-mono caret-emerald-400 selection:bg-emerald-500/30"
          spellCheck={false}
        />
        {isEvaluating && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center font-mono text-xs uppercase tracking-widest text-emerald-400 gap-2">
            <span className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></span>
            EVALUATING CODE...
          </div>
        )}
      </div>

      {/* Compile button */}
      <button
        onClick={handleExecute}
        disabled={isEvaluating || !code.trim()}
        className={`w-full py-3 rounded-xl font-mono text-sm uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 border cursor-pointer select-none transition-all ${
          isEvaluating || !code.trim()
            ? "border-zinc-800 bg-zinc-900/40 text-zinc-600 cursor-not-allowed"
            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(74,222,128,0.1)] hover:bg-emerald-500/20 hover:shadow-[0_0_20px_rgba(74,222,128,0.2)] active:scale-[0.99]"
        }`}
      >
        <span>EXECUTE SOLUTION ⚔️</span>
      </button>
    </div>
  );
}
