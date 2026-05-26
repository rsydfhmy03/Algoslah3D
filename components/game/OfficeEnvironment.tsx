"use client";

import React, { useMemo, useRef } from "react";
import { useFBX, useTexture } from "@react-three/drei";
import * as THREE from "three";

export default function OfficeEnvironment() {
  // Load texture palette
  const texture = useTexture("/assets/palette1.png");
  
  // Set texture parameters
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  // Load all FBX models
  const floorFbx = useFBX("/assets/Floor.fbx");
  const wallFbx = useFBX("/assets/Wall_Standard_Alt_2.fbx");
  const deskFbx = useFBX("/assets/Office_Desk_1.fbx");
  const chairFbx = useFBX("/assets/Chair_A.fbx");
  const monitorFbx = useFBX("/assets/Computer_Old.fbx");
  const caseFbx = useFBX("/assets/Computer_Case.fbx");
  const keyboardFbx = useFBX("/assets/Computer_Old_Keyboard.fbx");
  const bookshelfFbx = useFBX("/assets/Bookshelf.fbx");
  const trashbinFbx = useFBX("/assets/TrashBin_Small.fbx");
  const coffeeFbx = useFBX("/assets/CoffeeCup_Filled.fbx");
  const paperFbx = useFBX("/assets/Paper_Stray.fbx");

  // Helper to clone and inject texture
  const prepareModel = (fbx: THREE.Group, scale = 1) => {
    const cloned = fbx.clone();
    
    // Setup shadow casting/receiving and material injection
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        // Clone material to avoid modifying the original cached material
        const mat = new THREE.MeshStandardMaterial({
          map: texture.clone(),
          roughness: 0.8,
          metalness: 0.1,
        });
        child.material = mat;
      }
    });

    cloned.scale.setScalar(scale);
    return cloned;
  };

  // Memoize all cloned and textured components
  const floorGrid = useMemo(() => {
    const tiles: React.ReactNode[] = [];
    const size = 2; // Approximate size of the floor tiles
    
    // Create a 3x3 tiled floor grid centered at X=0, Z=-1
    for (let x = -1; x <= 1; x++) {
      for (let z = -2; z <= 0; z++) {
        const key = `floor-${x}-${z}`;
        const model = prepareModel(floorFbx, 0.01); // FBX scale correction
        tiles.push(
          <primitive 
            key={key} 
            object={model} 
            position={[x * size * 1.5, 0, z * size * 1.5]} 
          />
        );
      }
    }
    return tiles;
  }, [floorFbx, texture]);

  // Desk and objects setup
  const desk = useMemo(() => prepareModel(deskFbx, 0.01), [deskFbx, texture]);
  const monitor = useMemo(() => prepareModel(monitorFbx, 0.01), [monitorFbx, texture]);
  const cpu = useMemo(() => prepareModel(caseFbx, 0.01), [caseFbx, texture]);
  const keyboard = useMemo(() => prepareModel(keyboardFbx, 0.01), [keyboardFbx, texture]);
  const chair = useMemo(() => prepareModel(chairFbx, 0.01), [chairFbx, texture]);
  const coffee = useMemo(() => prepareModel(coffeeFbx, 0.01), [coffeeFbx, texture]);
  const paper = useMemo(() => prepareModel(paperFbx, 0.01), [paperFbx, texture]);
  
  // Extra elements
  const bookshelf = useMemo(() => prepareModel(bookshelfFbx, 0.01), [bookshelfFbx, texture]);
  const trashbin = useMemo(() => prepareModel(trashbinFbx, 0.01), [trashbinFbx, texture]);

  // Walls setup (North, East, West - South is omitted)
  const walls = useMemo(() => {
    const list: React.ReactNode[] = [];
    
    // North walls (at Z = -4.5)
    for (let i = -1.5; i <= 1.5; i += 1.5) {
      const wall = prepareModel(wallFbx, 0.01);
      list.push(
        <primitive 
          key={`wall-n-${i}`} 
          object={wall} 
          position={[i * 2, 0, -4.5]} 
        />
      );
    }

    // West wall (at X = -3.5, rotated 90 degrees)
    const wallW = prepareModel(wallFbx, 0.01);
    wallW.rotation.y = Math.PI / 2;
    list.push(
      <primitive 
        key="wall-w" 
        object={wallW} 
        position={[-3.0, 0, -2.2]} 
      />
    );

    // East wall (at X = 3.5, rotated -90 degrees)
    const wallE = prepareModel(wallFbx, 0.01);
    wallE.rotation.y = -Math.PI / 2;
    list.push(
      <primitive 
        key="wall-e" 
        object={wallE} 
        position={[3.0, 0, -2.2]} 
      />
    );

    return list;
  }, [wallFbx, texture]);

  // Target for the spotlight (focuses on the desk)
  const spotLightTarget = useRef<THREE.Object3D>(null);

  return (
    <group>
      {/* 1. Floor grid */}
      {floorGrid}

      {/* 2. Walls */}
      {walls}

      {/* 3. Bookshelf (Back Left Corner) */}
      <primitive 
        object={bookshelf} 
        position={[-2.4, 0, -4.0]} 
        rotation={[0, Math.PI / 4, 0]} 
      />

      {/* 4. Desk with items */}
      <group position={[0, 0, -2.0]}>
        <primitive object={desk} />
        
        {/* Keyboard centered on desk */}
        <primitive 
          object={keyboard} 
          position={[0, 0.85, 0.2]} 
          rotation={[0, 0, 0]}
        />
        
        {/* Old Monitor facing the chair */}
        <primitive 
          object={monitor} 
          position={[0, 0.85, -0.3]} 
          rotation={[0, Math.PI, 0]} 
        />
        
        {/* CPU Case next to monitor */}
        <primitive 
          object={cpu} 
          position={[-0.6, 0.85, -0.2]} 
          rotation={[0, Math.PI / 2, 0]} 
        />

        {/* Coffee cup */}
        <primitive 
          object={coffee} 
          position={[0.5, 0.85, 0.1]} 
          rotation={[0, Math.random() * Math.PI, 0]}
        />

        {/* Paper stray */}
        <primitive 
          object={paper} 
          position={[-0.3, 0.85, 0.15]} 
          rotation={[0, -0.2, 0]}
        />

        {/* Invisible Spotlight Target on the desk */}
        <object3D ref={spotLightTarget} position={[0, 0.85, 0]} />
      </group>

      {/* 5. Chair positioned in front of desk */}
      <primitive 
        object={chair} 
        position={[0, 0, -1.0]} 
        rotation={[0, 0, 0]} 
      />

      {/* 6. Trashbin */}
      <primitive 
        object={trashbin} 
        position={[0.9, 0, -1.5]} 
      />

      {/* LIGHTING FOR "OVERTIME NIGHT SHIFT" HACKER FEEL */}
      {/* Dim ambient light for dark mood */}
      <ambientLight intensity={0.12} color="#1a1a2e" />

      {/* Monitor glow spotLight pointing from monitor to player position */}
      {spotLightTarget.current && (
        <spotLight
          color="#4ade80"
          intensity={8}
          distance={10}
          angle={Math.PI / 3}
          penumbra={0.6}
          position={[0, 2.5, -2.3]} // Placed slightly above and in front of monitor
          target={spotLightTarget.current}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
      )}

      {/* Subtle green pointLight directly in front of the screen to simulate screen illumination */}
      <pointLight 
        color="#4ade80" 
        intensity={2} 
        distance={3} 
        position={[0, 1.2, -2.1]} 
      />

      {/* Soft blue light from top right for ambient contrast */}
      <directionalLight
        color="#3b82f6"
        intensity={1.2}
        position={[5, 8, 2]}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </group>
  );
}
