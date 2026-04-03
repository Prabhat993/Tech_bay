/**
 * ParticleField.jsx
 * ─────────────────
 * Three.js floating particle system that creates the "antigravity" ambient effect.
 * 
 * PERFORMANCE: Lazy-loaded via React.lazy in MainLayout. Uses instanced geometry
 * for 200 particles — single draw call. Respects prefers-reduced-motion.
 * 
 * INTEGRATION: Rendered as a fixed full-screen background layer (z-index: 0).
 * All UI content renders above it.
 */
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Particles({ count = 200 }) {
  const mesh = useRef();
  
  // Generate random positions and speeds for each particle
  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;       // x: spread across viewport
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;   // y: spread vertically
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;   // z: subtle depth
      spd[i] = 0.002 + Math.random() * 0.008;          // drift speed
    }
    return [pos, spd];
  }, [count]);

  // Animate: slow upward drift (defying gravity) with subtle sine wave
  useFrame((state) => {
    if (!mesh.current) return;
    const time = state.clock.elapsedTime;
    const posArray = mesh.current.geometry.attributes.position.array;
    
    for (let i = 0; i < count; i++) {
      // Drift upward slowly
      posArray[i * 3 + 1] += speeds[i];
      // Subtle horizontal sine wave
      posArray[i * 3] += Math.sin(time + i) * 0.001;
      
      // Reset particle to bottom when it floats above view
      if (posArray[i * 3 + 1] > 12) {
        posArray[i * 3 + 1] = -12;
        posArray[i * 3] = (Math.random() - 0.5) * 20;
      }
    }
    mesh.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#00E5FF"
        transparent
        opacity={0.4}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function ParticleField() {
  // Respect prefers-reduced-motion
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 pointer-events-none" 
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Particles count={200} />
      </Canvas>
    </div>
  );
}
