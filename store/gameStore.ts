import { create } from "zustand";

export type GamePhase = "menu" | "arena" | "dojo" | "gameover" | "victory";

export interface GameState {
  playerHP: number; // Max 100
  bossHP: number;   // Max 100
  roundTimer: number; // in seconds
  gamePhase: GamePhase;
  lastBigO: string | null;
  lastDamage: number;
  lastRoast: string;
  isEvaluating: boolean;
  isQTEActive: boolean;
  qteProgress: number;
  screenShake: boolean;
  activeLanguage: "javascript" | "php";
  
  // Actions
  startGame: (mode: "arena" | "dojo") => void;
  resetGame: () => void;
  damagePlayer: (amount: number) => void;
  damageBoss: (amount: number) => void;
  setEvaluating: (evaluating: boolean) => void;
  setEvalResult: (bigO: string, damage: number, roast: string) => void;
  triggerScreenShake: () => void;
  triggerQTE: () => void;
  tapQTE: () => void;
  tickTimer: () => void;
  changeLanguage: (lang: "javascript" | "php") => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  playerHP: 100,
  bossHP: 100,
  roundTimer: 90,
  gamePhase: "menu",
  lastBigO: null,
  lastDamage: 0,
  lastRoast: "",
  isEvaluating: false,
  isQTEActive: false,
  qteProgress: 0,
  screenShake: false,
  activeLanguage: "javascript",

  startGame: (mode) => {
    set({
      playerHP: 100,
      bossHP: 100,
      roundTimer: 90,
      gamePhase: mode,
      lastBigO: null,
      lastDamage: 0,
      lastRoast: "",
      isEvaluating: false,
      isQTEActive: false,
      qteProgress: 0,
      screenShake: false,
    });
  },

  resetGame: () => {
    set({
      playerHP: 100,
      bossHP: 100,
      roundTimer: 90,
      gamePhase: "menu",
      lastBigO: null,
      lastDamage: 0,
      lastRoast: "",
      isEvaluating: false,
      isQTEActive: false,
      qteProgress: 0,
      screenShake: false,
    });
  },

  damagePlayer: (amount) => {
    const nextHP = Math.max(0, get().playerHP - amount);
    set({ playerHP: nextHP });
    
    // Automatically trigger GameOver if HP hits 0
    if (nextHP <= 0) {
      set({ gamePhase: "gameover" });
    } else if (nextHP <= 20 && !get().isQTEActive) {
      // Trigger Quick Time Event Gym Break automatically when HP drops below 20
      get().triggerQTE();
    }
  },

  damageBoss: (amount) => {
    const nextHP = Math.max(0, get().bossHP - amount);
    set({ bossHP: nextHP });
    
    // Automatically trigger Victory if Boss HP hits 0
    if (nextHP <= 0) {
      set({ gamePhase: "victory" });
    }
  },

  setEvaluating: (evaluating) => {
    set({ isEvaluating: evaluating });
  },

  setEvalResult: (bigO, damage, roast) => {
    set({
      lastBigO: bigO,
      lastDamage: damage,
      lastRoast: roast,
      isEvaluating: false,
    });

    // Handle game mechanics based on evaluation
    if (damage > 0) {
      get().damageBoss(damage);
    }
    
    // O(N^2) or worse results trigger screen shake and cause self-damage (stress)
    if (bigO === "O(N^2)" || bigO === "O(N^3)" || bigO === "O(2^N)" || bigO === "O(N!)") {
      get().triggerScreenShake();
      get().damagePlayer(15); // Stress damages health
    }
  },

  triggerScreenShake: () => {
    set({ screenShake: true });
    setTimeout(() => {
      set({ screenShake: false });
    }, 500);
  },

  triggerQTE: () => {
    set({ isQTEActive: true, qteProgress: 0 });
  },

  tapQTE: () => {
    if (!get().isQTEActive) return;
    
    const nextProgress = get().qteProgress + 12; // Need ~9 taps to fill
    if (nextProgress >= 100) {
      // Gym Break Selesai! Restore player health to 50%
      set({
        isQTEActive: false,
        qteProgress: 0,
        playerHP: Math.max(50, get().playerHP + 40),
      });
    } else {
      set({ qteProgress: nextProgress });
    }
  },

  tickTimer: () => {
    if (get().gamePhase !== "arena") return;
    
    const nextTimer = get().roundTimer - 1;
    if (nextTimer <= 0) {
      // Time out! Bug monster wins (deadline missed)
      set({ roundTimer: 0, gamePhase: "gameover" });
    } else {
      set({ roundTimer: nextTimer });
      
      // Boss attacks player passively every 7 seconds
      if (nextTimer % 7 === 0) {
        get().damagePlayer(8);
      }
    }
  },

  changeLanguage: (lang) => {
    set({ activeLanguage: lang });
  },
}));
