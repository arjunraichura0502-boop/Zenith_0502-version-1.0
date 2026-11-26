"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { Suspense, useRef } from "react";
import * as THREE from "three";

function EarthHorizon() {
  const mesh = useRef<THREE.Mesh>(null);
  const atmosphere = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mesh.current) mesh.current.position.y = -8.2 + Math.sin(t * 0.08) * 0.06;
    if (atmosphere.current) atmosphere.current.scale.setScalar(1 + Math.sin(t * 0.1) * 0.004);
  });

  return (
    <group>
      <mesh ref={atmosphere} position={[0, -8.4, -1]}>
        <sphereGeometry args={[10.2, 64, 64]} />
        <meshBasicMaterial color="#9fb9cf" transparent opacity={0.2} side={THREE.BackSide} />
      </mesh>
      <mesh ref={mesh} position={[0, -8.2, 0]} rotation={[Math.PI / 2.1, 0, 0]}>
        <sphereGeometry args={[10, 96, 96]} />
        <meshStandardMaterial color="#344b5d" roughness={0.9} metalness={0.05} />
      </mesh>
    </group>
  );
}

function easeOut(x: number) {
  return 1 - Math.pow(1 - x, 3);
}

function Sun() {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    const rise = Math.min(state.clock.elapsedTime * 0.06, 1);
    if (group.current) group.current.position.set(2.2, THREE.MathUtils.lerp(-3.4, -0.9, easeOut(rise)), -4.5);
  });

  return (
    <group ref={group}>
      <mesh><sphereGeometry args={[1.5, 48, 48]} /><meshBasicMaterial color="#d8b76f" /></mesh>
      <mesh><sphereGeometry args={[2.1, 48, 48]} /><meshBasicMaterial color="#d8b76f" transparent opacity={0.2} blending={THREE.AdditiveBlending} /></mesh>
      <mesh><sphereGeometry args={[3.1, 48, 48]} /><meshBasicMaterial color="#d8b76f" transparent opacity={0.07} blending={THREE.AdditiveBlending} /></mesh>
    </group>
  );
}

function Sunlight() {
  const light = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    const rise = Math.min(state.clock.elapsedTime * 0.06, 1);
    if (light.current) light.current.intensity = 4 + easeOut(rise) * 24;
  });
  return <pointLight ref={light} position={[2.2, -0.9, -4.5]} color="#d8b76f" distance={30} decay={1.6} />;
}

function RimLight() {
  const target = useRef<THREE.Object3D>(null);
  return (
    <group>
      <object3D ref={target} position={[0, -6, 2]} />
      <spotLight position={[0, -2, 6]} target={target.current ?? undefined} color="#a6c1d3" intensity={18} angle={1} penumbra={1} distance={40} />
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0.4, 7], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }} className="!absolute inset-0">
      <color attach="background" args={["#e8eff7"]} />
      <fog attach="fog" args={["#e8eff7", 12, 30]} />
      <ambientLight intensity={0.22} />
      <Suspense fallback={null}>
        <Stars radius={60} depth={30} count={900} factor={1.5} saturation={0} fade speed={0.25} />
        <Sunlight />
        <RimLight />
        <EarthHorizon />
        <Sun />
      </Suspense>
    </Canvas>
  );
}
