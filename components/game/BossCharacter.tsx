"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { useGLTF, Html, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";

const ROAST_TEXTS = [
  "Spaghetti Code Detected! 🍝",
  "Memory Leak in Production! 💧",
  "Deadline H-1 Jam! ⏰",
  "Merge Conflict (84 files)! 💥",
  "Uncaught ReferenceError: brain is not defined! 🧠",
  "NullPointerException! 💀",
  "Server overload 500! 🚨",
  "AWS Bill: $12,000! 💸",
  "Refactor atau Dipecat! 💼",
  "PHP 5.6 detected on modern server! 🦖"
];

export default function BossCharacter() {
  const { bossHP } = useGameStore();
  const groupRef = useRef<THREE.Group>(null);
  
  // Load boss model
  const { scene: bossScene } = useGLTF("/assets/Mannequin_Large.glb");
  const texture = useTexture("/assets/palette1.png");

  // State for floating bubble text
  const [bubbleText, setBubbleText] = useState(ROAST_TEXTS[0]);
  const [showBubble, setShowBubble] = useState(true);

  // Clone and style the boss
  const bossGroup = useMemo(() => {
    const cloned = bossScene.clone();
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        // Give the boss a dark, glowing red matrix look
        child.material = new THREE.MeshStandardMaterial({
          map: texture.clone(),
          color: new THREE.Color("#220000"), // Dark body
          emissive: new THREE.Color("#ef4444"), // Red neon glow
          emissiveIntensity: 0.8,
          roughness: 0.3,
          metalness: 0.8
        });
      }
    });
    return cloned;
  }, [bossScene, texture]);

  // Handle periodic text bubbles
  useEffect(() => {
    const interval = setInterval(() => {
      const randomText = ROAST_TEXTS[Math.floor(Math.random() * ROAST_TEXTS.length)];
      setBubbleText(randomText);
      setShowBubble(true);

      // Hide bubble after 3 seconds
      const timeout = setTimeout(() => {
        setShowBubble(false);
      }, 3000);

      return () => clearTimeout(timeout);
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  // Floating bobbing motion and slow breathing scale
  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Smooth floating
    groupRef.current.position.y = Math.sin(time * 1.5) * 0.15 + 1.7;
    
    // Slow breathing scale oscillation
    const scaleFactor = 1.0 + Math.sin(time * 3) * 0.02;
    groupRef.current.scale.set(scaleFactor, scaleFactor, scaleFactor);

    // Make the boss look slightly left/right dynamically
    groupRef.current.rotation.y = Math.sin(time * 0.5) * 0.1;
  });

  return (
    <group 
      ref={groupRef} 
      position={[0, 1.8, -3.2]} // Hovering behind the desk
      rotation={[0, 0, 0]}      // Facing the player sitting at the desk
    >
      <primitive object={bossGroup} />

      {/* Floating Boss Speech Bubble */}
      {showBubble && bossHP > 0 && (
        <Html 
          position={[0, 1.5, 0]} 
          center 
          distanceFactor={6}
          className="pointer-events-none"
        >
          <div className="glass-panel-red border border-red-500/30 text-red-400 font-mono text-xs px-3 py-1.5 rounded-lg whitespace-nowrap shadow-lg shadow-red-950/40 select-none uppercase tracking-wide flex items-center gap-1.5 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block animate-ping"></span>
            {bubbleText}
          </div>
        </Html>
      )}
    </group>
  );
}

// Pre-load assets
useGLTF.preload("/assets/Mannequin_Large.glb");
