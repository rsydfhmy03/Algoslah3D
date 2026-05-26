"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { motion } from "framer-motion";

// Individual Bar component with smooth position interpolation
function ArrayBar({ 
  value, 
  index, 
  total, 
  isComparing, 
  isSwapping 
}: { 
  value: number; 
  index: number; 
  total: number; 
  isComparing: boolean; 
  isSwapping: boolean; 
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // X offset: centered around 0
  const targetX = (index - (total - 1) / 2) * 0.8;

  // Smoothly interpolate position X
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        targetX,
        15 * delta
      );
    }
  });

  // Determine color based on states
  const getColor = () => {
    if (isSwapping) return "#ef4444"; // Red for swap
    if (isComparing) return "#3b82f6"; // Blue for compare
    return "#4ade80"; // Green default
  };

  const height = value * 0.4 + 0.5;

  return (
    <mesh
      ref={meshRef}
      position={[targetX, height / 2, 0]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[0.6, height, 0.6]} />
      <meshStandardMaterial
        color={getColor()}
        roughness={0.4}
        metalness={0.2}
        emissive={getColor()}
        emissiveIntensity={isComparing || isSwapping ? 0.3 : 0.05}
      />
      {/* Value Label above the bar */}
      <Html position={[0, height / 2 + 0.3, 0]} center>
        <div className="font-mono text-[10px] text-zinc-400 bg-zinc-950/80 px-1 rounded select-none border border-zinc-800">
          {value}
        </div>
      </Html>
    </mesh>
  );
}

// Scene wrapper
function DojoScene({ 
  array, 
  comparing, 
  swapping 
}: { 
  array: number[]; 
  comparing: number[]; 
  swapping: number[]; 
}) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
      <pointLight position={[-5, 5, -5]} intensity={0.5} />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0b0b12" roughness={0.9} />
      </mesh>
      
      {/* Grid Helper */}
      <gridHelper args={[20, 20, "#1d1d2b", "#0f0f18"]} position={[0, 0.01, 0]} />

      {/* Render Bars */}
      {array.map((val, idx) => (
        <ArrayBar
          key={`bar-${val}`} // Keep stable key by values (since values are unique 1-8)
          value={val}
          index={idx}
          total={array.length}
          isComparing={comparing.includes(idx)}
          isSwapping={swapping.includes(idx)}
        />
      ))}

      <OrbitControls 
        minDistance={3} 
        maxDistance={12} 
        maxPolarAngle={Math.PI / 2 - 0.05} 
      />
    </>
  );
}

export default function DojoPage() {
  const INITIAL_ARRAY = [5, 3, 8, 2, 6, 1, 7, 4];
  const [array, setArray] = useState<number[]>([...INITIAL_ARRAY]);
  const [comparing, setComparing] = useState<number[]>([]);
  const [swapping, setSwapping] = useState<number[]>([]);
  const [isSorting, setIsSorting] = useState(false);
  const [speed, setSpeed] = useState(400); // ms delay
  const [stepsCount, setStepsCount] = useState(0);
  const [bigOInfo, setBigOInfo] = useState("O(N²) - Bubble Sort");

  const sortingRef = useRef(false);

  // Helper function to sleep
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleReset = () => {
    sortingRef.current = false;
    setIsSorting(false);
    setArray([...INITIAL_ARRAY]);
    setComparing([]);
    setSwapping([]);
    setStepsCount(0);
  };

  // Bubble Sort algorithm step-by-step
  const bubbleSort = async () => {
    if (isSorting) return;
    setIsSorting(true);
    sortingRef.current = true;
    setBigOInfo("O(N²) - Bubble Sort");
    
    let arr = [...array];
    let steps = 0;
    
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (!sortingRef.current) return;

        setComparing([j, j + 1]);
        await sleep(speed);

        if (arr[j] > arr[j + 1]) {
          setSwapping([j, j + 1]);
          
          // Swap elements
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          
          setArray([...arr]);
          steps++;
          setStepsCount(steps);
          await sleep(speed);
          setSwapping([]);
        }
      }
    }
    
    setComparing([]);
    setSwapping([]);
    setIsSorting(false);
    sortingRef.current = false;
  };

  // Quick Sort (Mock animation setup for simplicity & safety)
  const quickSortMock = async () => {
    if (isSorting) return;
    setIsSorting(true);
    sortingRef.current = true;
    setBigOInfo("O(N log N) - Quick Sort");
    
    let arr = [...array];
    let steps = 0;

    // Standard Quick Sort animation loop
    const partition = async (low: number, high: number): Promise<number> => {
      let pivot = arr[high];
      let i = low - 1;
      
      for (let j = low; j < high; j++) {
        if (!sortingRef.current) return -1;
        
        setComparing([j, high]);
        await sleep(speed);
        
        if (arr[j] < pivot) {
          i++;
          setSwapping([i, j]);
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;
          setArray([...arr]);
          steps++;
          setStepsCount(steps);
          await sleep(speed);
          setSwapping([]);
        }
      }
      
      if (!sortingRef.current) return -1;
      setSwapping([i + 1, high]);
      const temp = arr[i + 1];
      arr[i + 1] = arr[high];
      arr[high] = temp;
      setArray([...arr]);
      steps++;
      setStepsCount(steps);
      await sleep(speed);
      setSwapping([]);
      return i + 1;
    };

    const sort = async (low: number, high: number) => {
      if (low < high) {
        let pi = await partition(low, high);
        if (pi === -1) return;
        await sort(low, pi - 1);
        await sort(pi + 1, high);
      }
    };

    await sort(0, arr.length - 1);
    
    setComparing([]);
    setSwapping([]);
    setIsSorting(false);
    sortingRef.current = false;
  };

  useEffect(() => {
    return () => {
      sortingRef.current = false;
    };
  }, []);

  return (
    <main className="w-screen h-screen flex flex-col p-4 bg-[#040409] text-zinc-100 overflow-hidden font-sans">
      {/* Top Header Row */}
      <header className="flex justify-between items-center pb-3 border-b border-zinc-900">
        <div className="flex items-center gap-3 font-mono">
          <div className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded">
            THE DOJO
          </div>
          <span className="text-zinc-500 text-sm">|</span>
          <span className="text-sm font-bold tracking-wider uppercase text-zinc-300">
            Sorting & Complexity Visualizer
          </span>
        </div>
        
        <Link href="/">
          <button className="px-4 py-1.5 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 text-zinc-400 hover:text-zinc-200 rounded-lg text-xs font-mono transition-colors cursor-pointer">
            ← ESCAPE TO MENU
          </button>
        </Link>
      </header>

      {/* Viewport & Controls Grid */}
      <div className="flex-1 flex gap-4 min-h-0 mt-4">
        {/* Left Side: 3D Viewport */}
        <section className="flex-1 relative bg-zinc-950/40 border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl">
          <div className="absolute top-3 left-3 bg-zinc-950/90 border border-zinc-800 text-[10px] text-zinc-500 font-mono px-2 py-0.5 rounded z-30 uppercase tracking-widest pointer-events-none">
            DOJO_VISUALIZER_3D
          </div>
          
          <Canvas
            shadows
            camera={{ position: [0, 5, 8], fov: 50 }}
            className="w-full h-full"
          >
            <color attach="background" args={["#030307"]} />
            <DojoScene array={array} comparing={comparing} swapping={swapping} />
          </Canvas>
        </section>

        {/* Right Side: Controls and Info */}
        <aside className="w-80 flex flex-col gap-4 shrink-0 font-mono">
          {/* Controls Card */}
          <div className="glass-panel border-zinc-800/40 rounded-2xl p-4 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-zinc-400 border-b border-zinc-800 pb-2 uppercase tracking-widest">
              Visualizer Controls
            </h3>
            
            <div className="flex flex-col gap-2">
              <button
                onClick={bubbleSort}
                disabled={isSorting}
                className="w-full py-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-40 disabled:hover:bg-transparent rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                🔴 BUBBLE SORT (O(N²))
              </button>
              
              <button
                onClick={quickSortMock}
                disabled={isSorting}
                className="w-full py-2.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 hover:bg-blue-500/20 disabled:opacity-40 disabled:hover:bg-transparent rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                🔵 QUICK SORT (O(N log N))
              </button>

              <button
                onClick={handleReset}
                className="w-full py-2.5 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/40 text-zinc-400 rounded-xl text-xs transition-all cursor-pointer"
              >
                RESET ARRAY 🔄
              </button>
            </div>

            {/* Speed Range Slider */}
            <div className="flex flex-col gap-1.5 mt-2">
              <div className="flex justify-between text-[10px] text-zinc-500">
                <span>SPEED DELAY:</span>
                <span>{speed}ms</span>
              </div>
              <input
                type="range"
                min="100"
                max="1000"
                step="50"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full h-1 bg-zinc-900 border border-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>

          {/* Metrics Card */}
          <div className="glass-panel border-zinc-800/40 rounded-2xl p-4 flex flex-col gap-3">
            <h3 className="text-xs font-bold text-zinc-400 border-b border-zinc-800 pb-2 uppercase tracking-widest">
              Live Metrics
            </h3>
            
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">ALGORITHM:</span>
                <span className="text-zinc-300 font-bold">{bigOInfo.split(" - ")[1] || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">BIG O BOUND:</span>
                <span className="text-emerald-400 font-bold">{bigOInfo.split(" - ")[0]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">SWAP STEPS:</span>
                <span className="text-zinc-300 font-bold">{stepsCount}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
