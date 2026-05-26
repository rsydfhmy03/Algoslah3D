"use client";

import React, { useEffect, useRef, useMemo } from "react";
import { useGLTF, useAnimations, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";

export default function PlayerCharacter() {
  const { lastBigO, isEvaluating, isQTEActive } = useGameStore();

  // Load model and animation assets
  const { scene: charScene } = useGLTF("/assets/Mannequin_Medium.glb");
  const { animations: anims } = useGLTF("/assets/Rig_Medium_General.glb");
  
  // Load texture
  const texture = useTexture("/assets/palette1.png");
  texture.colorSpace = THREE.SRGBColorSpace;

  // Clone scene so we don't affect other instances of the model
  const playerGroup = useMemo(() => {
    const cloned = charScene.clone();
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.material = new THREE.MeshStandardMaterial({
          map: texture.clone(),
          roughness: 0.8,
          metalness: 0.1,
        });
      }
    });
    return cloned;
  }, [charScene, texture]);

  // Hook up animations
  const groupRef = useRef<THREE.Group>(null);
  const { actions, names } = useAnimations(anims, playerGroup);

  // Play appropriate animations based on state
  useEffect(() => {
    if (!actions || names.length === 0) return;

    // Detect animations dynamically from names
    // Examples of animation names in KayKit general rig: "Idle", "Walk", "Run", "Interact", "Attack"
    const idleAnimName = names.find(n => n.toLowerCase().includes("idle")) || names[0];
    const typeAnimName = names.find(n => n.toLowerCase().includes("interact") || n.toLowerCase().includes("type")) || names[1] || names[0];
    const attackAnimName = names.find(n => n.toLowerCase().includes("attack") || n.toLowerCase().includes("slash") || n.toLowerCase().includes("wave")) || names[2] || names[0];
    const qteAnimName = names.find(n => n.toLowerCase().includes("jump") || n.toLowerCase().includes("cheer") || n.toLowerCase().includes("wave")) || names[3] || names[0];

    // Determine target animation based on game states
    let activeActionName = idleAnimName;

    if (isQTEActive) {
      activeActionName = qteAnimName;
    } else if (isEvaluating) {
      activeActionName = typeAnimName;
    } else if (lastBigO === "O(1)") {
      activeActionName = attackAnimName;
    } else if (lastBigO === "O(N)" || lastBigO === "O(N log N)") {
      activeActionName = attackAnimName;
    } else if (lastBigO === "O(N^2)") {
      activeActionName = idleAnimName; // Sluggish / stunned
    }

    // Crossfade/Play transition
    const currentAction = actions[activeActionName];
    if (currentAction) {
      // Set parameters based on time complexity result
      if (lastBigO === "O(N^2)" && activeActionName === attackAnimName) {
        currentAction.timeScale = 0.25; // Slow motion attack
      } else {
        currentAction.timeScale = 1.0;
      }

      // Stop all other actions
      Object.keys(actions).forEach((key) => {
        const act = actions[key];
        if (act && act !== currentAction) {
          act.fadeOut(0.3);
        }
      });

      // Play active action
      currentAction.reset().fadeIn(0.3).play();
    }

    return () => {
      // Fade out on cleanup
      currentAction?.fadeOut(0.3);
    };
  }, [actions, names, lastBigO, isEvaluating, isQTEActive]);

  // Custom visual effects (like pulsing green light/shader or mesh shake)
  useFrame((state) => {
    if (!groupRef.current) return;
    
    // Slow down character frame/rotation speed during O(N^2) evaluation
    if (lastBigO === "O(N^2)") {
      const shake = Math.sin(state.clock.getElapsedTime() * 40) * 0.01;
      groupRef.current.position.x = shake;
    } else {
      groupRef.current.position.x = 0;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.1, -0.95]} rotation={[0, Math.PI, 0]}>
      <primitive object={playerGroup} />
    </group>
  );
}

// Pre-load assets
useGLTF.preload("/assets/Mannequin_Medium.glb");
useGLTF.preload("/assets/Rig_Medium_General.glb");
