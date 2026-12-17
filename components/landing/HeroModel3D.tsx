'use client';
import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Environment, ContactShadows, Center, Bounds, Float } from '@react-three/drei';
import * as THREE from 'three';

const MODELS = [
  'https://modelviewer.dev/shared-assets/models/Astronaut.glb',
  'https://modelviewer.dev/shared-assets/models/Horse.glb',
];

interface Props {
  /** Which model to show. Defaults to a random pick on mount. */
  modelIndex?: number;
  /** Visual style hint */
  variant?: 'realistic' | 'orange';
}

export function HeroModel3D({ modelIndex = 0, variant = 'realistic' }: Props) {
  const src = MODELS[modelIndex % MODELS.length];
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Force R3F to remeasure after mount (fixes initial 300x150 default canvas size)
  useEffect(() => {
    const triggerResize = () => window.dispatchEvent(new Event('resize'));
    const timeouts = [50, 200, 500, 1000].map((ms) => setTimeout(triggerResize, ms));
    return () => timeouts.forEach(clearTimeout);
  }, []);

  return (
    <div ref={wrapperRef} className="w-full h-full" style={{ minHeight: 300 }}>
      <Canvas
        shadows
        camera={{ position: [2.5, 1.5, 3.5], fov: 35 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.4}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-5, 5, -5]} intensity={0.4} color="#FF6B35" />

          <Environment preset="studio" />

          <Bounds fit clip margin={1.4}>
            <SpinningModel src={src} variant={variant} />
          </Bounds>

          <ContactShadows position={[0, -0.01, 0]} opacity={0.4} scale={6} blur={2.5} far={2} />
        </Suspense>
      </Canvas>
    </div>
  );
}

function SpinningModel({ src, variant }: { src: string; variant: 'realistic' | 'orange' }) {
  const ref = useRef<THREE.Group>(null!);
  const { scene } = useGLTF(src);

  // Slow auto-rotation for hero
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.35;
  });

  // Apply variant material
  if (variant === 'orange') {
    scene.traverse((c) => {
      if (c instanceof THREE.Mesh && c.material) {
        const mat = c.material as THREE.MeshStandardMaterial;
        if (mat.color) mat.color = new THREE.Color('#FF6B35');
        mat.metalness = 0.2;
        mat.roughness = 0.4;
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
  } else {
    scene.traverse((c) => {
      if (c instanceof THREE.Mesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
  }

  return (
    <group ref={ref}>
      <Float floatIntensity={0.4} rotationIntensity={0.2} speed={1.2}>
        <Center>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <primitive object={scene as any} />
        </Center>
      </Float>
    </group>
  );
}

// Preload for fast hero load
useGLTF.preload(MODELS[0]);
useGLTF.preload(MODELS[1]);
