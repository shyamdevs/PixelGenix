"use client";
import { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** The PixelGenix mascot that stands in the middle of the room. Swap the file in /public/gallary-animate to change it. */
export const CHARACTER_URL = "/gallary-animate/pixelgenix_character_web_20k.glb";

let glowTex = null;
function getGlow() {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.45, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

/**
 * `height` is the figure's height in world units; its feet sit at y = 0 of the group (the parent positions the group on the mound).
 * The group is turned to face the camera every frame by the world. +Z of the group is "front".
 * Lights live inside the group, so the rim light always stays behind the character as the camera orbits.
 */
export default function Character({ height, ref }) {
  const gltf = useLoader(GLTFLoader, CHARACTER_URL);
  const model = useMemo(() => {
    const root = gltf.scene;
    root.traverse(o => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      const m = o.material;
      if (m) { m.envMapIntensity = 1; if (m.normalScale) m.normalScale.set(0.8, 0.8); m.needsUpdate = true; }
    });
    return root;
  }, [gltf]);
  const glow = useMemo(() => getGlow(), []);

  return <group ref={ref} visible={false}>
    {/* soft blue aura behind + contact shadow under the feet */}
    <mesh position={[0, height * 0.52, -height * 0.35]} scale={[height * 2.3, height * 2.3, 1]} renderOrder={1}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={glow} color="#2a55ff" transparent opacity={0.42} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]} scale={[height * 0.7, height * 0.7, 1]} renderOrder={1}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={glow} color="#02030c" transparent opacity={0.7} depthWrite={false} />
    </mesh>

    {/* the exported model looks along +X, so it is turned a quarter so that its front is +Z */}
    <primitive object={model} scale={height} position={[0, height / 2, 0]} rotation-y={-Math.PI / 2} />

    <hemisphereLight args={["#6f8cff", "#0a1050", 0.9]} />
    <directionalLight position={[1.2, 2.4, 3.2]} intensity={2.4} color="#e6edff" />
    <directionalLight position={[-2.6, 1.6, -2.4]} intensity={7} color="#2f63ff" />
    <directionalLight position={[2.6, 1.2, -2.4]} intensity={4.5} color="#25c9ff" />
    <directionalLight position={[0, -1.5, 1.5]} intensity={1.4} color="#1d3cff" />
  </group>;
}
