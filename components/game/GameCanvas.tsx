"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import OfficeEnvironment from "./OfficeEnvironment";
import PlayerCharacter from "./PlayerCharacter";
import BossCharacter from "./BossCharacter";
import { useGameStore } from "@/store/gameStore";

function Scene() {
  return (
    <>
      <OfficeEnvironment />
      <PlayerCharacter />
      <BossCharacter />
    </>
  );
}

function Loader() {
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 glass-panel border border-emerald-500/20 px-6 py-4 rounded-xl shadow-2xl select-none min-w-[200px]">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-mono text-emerald-400 text-xs uppercase tracking-widest animate-pulse">
          Compiling Assets...
        </p>
      </div>
    </Html>
  );
}

export default function GameCanvas() {
  const { screenShake } = useGameStore();

  return (
    <div className={`w-full h-full relative transition-all duration-75 ${screenShake ? "animate-shake" : ""}`}>
      {/* Glow scanline overlays for retro CRT terminal feel */}
      <div className="absolute inset-0 pointer-events-none scanline z-10 opacity-30 rounded-2xl overflow-hidden"></div>
      <div className="absolute inset-0 pointer-events-none z-10 bg-radial-[circle_at_center,transparent_40%,rgba(0,0,0,0.4)_100%] rounded-2xl overflow-hidden"></div>

      <Canvas
        shadows
        camera={{
          position: [0, 2.8, 1.8], // Camera positioned slightly up and back, looking at desk
          fov: 65,
        }}
        gl={{ antialias: true }}
        className="w-full h-full rounded-2xl bg-[#030307]"
      >
        <color attach="background" args={["#030307"]} />
        <fog attach="fog" args={["#030307", 5, 12]} />
        
        <Suspense fallback={<Loader />}>
          <Scene />
        </Suspense>

        <OrbitControls
          makeDefault
          target={[0, 0.9, -1.3]} // Looking at the desk top area
          minDistance={1.2}
          maxDistance={5.0}
          maxPolarAngle={Math.PI / 2 - 0.05} // Prevent camera from looking below the floor
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  );
}
