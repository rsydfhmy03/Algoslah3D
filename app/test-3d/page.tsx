"use client";

import { Canvas } from "@react-three/fiber";
import { 
  OrbitControls, 
  useFBX, 
  useGLTF,
  useAnimations,
  Environment, 
  ContactShadows, 
  Html,
  useTexture
} from "@react-three/drei";
import { useEffect, Suspense, useRef } from "react";
import * as THREE from "three";

// --- 1. KOMPONEN KARAKTER ---
function MainCharacter() {
  const group = useRef<THREE.Group>(null);
  
  const { scene } = useGLTF("/assets/Mannequin_Medium.glb");
  const { animations } = useGLTF("/assets/Rig_Medium_General.glb");
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    // Jalankan animasi Idle
    const idleAction = actions["Idle"] || actions[Object.keys(actions)[0]];
    if (idleAction) {
      idleAction.reset().fadeIn(0.5).play();
    }
    return () => {
      if (idleAction) idleAction.fadeOut(0.5);
    };
  }, [actions]);

  return (
    // Posisi Z diubah ke 1.5 agar dia berdiri pas di area kursi
    <group ref={group} position={[0, -0.99, 1.5]} rotation={[0, Math.PI, 0]}>
      <primitive object={scene} scale={1} />
    </group>
  );
}

// --- 2. KOMPONEN RUANGAN (DIORAMA MATA ANGIN) ---
function OfficeEnvironment() {
  const floor = useFBX("/assets/Floor.fbx");
  const wall = useFBX("/assets/Wall_Standard_Alt_2.fbx");
  const desk = useFBX("/assets/Office_Desk_1.fbx");
  const chair = useFBX("/assets/Chair_A.fbx"); 
  const monitor = useFBX("/assets/Computer_Old.fbx");
  const cpu = useFBX("/assets/Computer_Case.fbx");
  const keyboard = useFBX("/assets/Computer_Old_Keyboard.fbx");
  const bookshelf = useFBX("/assets/Bookshelf.fbx");
  const trash = useFBX("/assets/TrashBin_Small.fbx");
  const coffee = useFBX("/assets/CoffeeCup_Filled.fbx");
  const paper = useFBX("/assets/Paper_Stray.fbx");

  const baseTexture = useTexture("/assets/palette1.png");

  useEffect(() => {
    const texture = baseTexture.clone();
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.needsUpdate = true;

    const applyColor = (model: THREE.Group) => {
      const clonedModel = model.clone();
      clonedModel.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.material = new THREE.MeshStandardMaterial({ 
            map: texture, roughness: 0.9 
          });
        }
      });
      return clonedModel;
    };

    floor.children = applyColor(floor).children;
    wall.children = applyColor(wall).children;
    desk.children = applyColor(desk).children;
    chair.children = applyColor(chair).children;
    monitor.children = applyColor(monitor).children;
    cpu.children = applyColor(cpu).children;
    keyboard.children = applyColor(keyboard).children;
    bookshelf.children = applyColor(bookshelf).children;
    trash.children = applyColor(trash).children;
    coffee.children = applyColor(coffee).children;
    paper.children = applyColor(paper).children;

  }, [floor, wall, desk, chair, monitor, cpu, keyboard, bookshelf, trash, coffee, paper, baseTexture]);

  const scale = 0.01; 
  const deskY = 92; 
  
  // Variabel Dimensi Ruangan
  const roomSize = 400; // Jarak tembok dari tengah meja
  const wallScale = 10; // Cukup 10 agar proporsional, jangan 30

  return (
    <group scale={scale} position={[0, -1, 0]}>
      {/* LANTAI */}
      <primitive object={floor} position={[-500, 0, -500]} scale={[15, 1, 15]} />
      
      {/* TEMBOK (Konsep Diorama - Selatan Dihapus) */}
      {/* UTARA (Depan - Dibalik monitor) */}
      <primitive object={wall.clone()} position={[0, 0, -roomSize]} scale={[wallScale, 4, 1]} />
      
      {/* BARAT (Kiri) */}
      <primitive object={wall.clone()} position={[-roomSize, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[wallScale, 4, 1]} />
      
      {/* TIMUR (Kanan) */}
      <primitive object={wall.clone()} position={[roomSize, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[wallScale, 4, 1]} />
      
      {/* FURNITUR */}
      <primitive object={desk} position={[0, 0, 0]} />
      <primitive object={chair} position={[0, 0, 110]} rotation={[0, Math.PI, 0]} />
      <primitive object={trash} position={[-90, 0, 50]} />
      <primitive object={cpu} position={[80, 0, -20]} /> 
      <primitive object={bookshelf} position={[-300, 0, -300]} rotation={[0, Math.PI / 4, 0]} scale={[2, 2, 2]} />

      {/* BARANG DI ATAS MEJA */}
      <primitive object={monitor} position={[0, deskY, -20]} /> 
      <primitive object={keyboard} position={[0, deskY, 20]} /> 
      <primitive object={coffee} position={[50, deskY, 10]} />
      <primitive object={paper} position={[-50, deskY, 15]} rotation={[0, 0.5, 0]} />
    </group>
  );
}

export default function GameArenaPage() {
  return (
    <div className="w-full h-screen bg-black flex flex-col items-center justify-center">
      <div className="absolute top-5 z-10 text-white text-center pointer-events-none">
        <h1 className="text-2xl font-bold font-mono text-red-500">SYNTAX TERROR</h1>
        <p className="text-sm text-gray-400">Night Shift - System Critical</p>
      </div>

      <Canvas 
        // Kamera digeser ke Z=6 agar mundur sedikit, membebaskan pandangan ke karakter
        camera={{ position: [0, 2, 6], fov: 60 }}
      >
        <ambientLight intensity={0.2} />
        <spotLight position={[0, 0.5, 0]} intensity={3} color="#4ade80" angle={1} distance={5} />
        <pointLight position={[0, 4, 0]} intensity={1.5} color="#ffffff" />
        
        <Environment preset="night" /> 

        <Suspense fallback={
          <Html center>
            <span className="text-green-400 font-mono whitespace-nowrap">Loading Environment...</span>
          </Html>
        }>
          <OfficeEnvironment />
          <MainCharacter />
          <ContactShadows position={[0, -0.99, 0]} opacity={0.8} scale={15} blur={2} far={4} />
        </Suspense>

        <OrbitControls 
          enablePan={false}
          enableZoom={true} 
          minDistance={3}
          maxDistance={10}
          maxPolarAngle={Math.PI / 2 - 0.05} // Tidak bisa lihat dari bawah lantai
          target={[0, 0.5, 0]} 
        />
      </Canvas>
    </div>
  );
}

useGLTF.preload("/assets/Mannequin_Medium.glb");
useGLTF.preload("/assets/Rig_Medium_General.glb");