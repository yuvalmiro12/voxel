'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  OrbitControls,
  useGLTF,
  Environment,
  ContactShadows,
  Center,
  Bounds,
  Text,
} from '@react-three/drei';
import * as THREE from 'three';
import { usePersonalizeStore } from '@/lib/store/personalize';
import { useEditingStore } from '@/lib/store/editing';
import { useStudioStore } from '@/lib/store/studio';
import { analyzeObject } from '@/lib/3d/analyze';
import { useViewerStore, CAMERA_PRESETS, ENVIRONMENT_PRESETS, type CameraPreset, type EnvironmentPreset } from '@/lib/store/viewer';
import { COLORS } from '@/lib/mock/personalize';
import { toast } from '@/lib/store/toast';
import {
  RotateCcw,
  Maximize2,
  Play,
  Pause,
  Camera,
  Grid3x3,
  LayoutGrid,
  BarChart3,
} from 'lucide-react';

interface ModelViewer3DProps {
  src: string;
}

interface ModelStats {
  vertices: number;
  triangles: number;
  materials: number;
}

export function ModelViewer3D({ src }: ModelViewer3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const orbitControlsRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [stats, setStats] = useState<ModelStats | null>(null);

  useEffect(() => {
    setIsReady(false);
    const timer = setTimeout(() => setIsReady(true), 600);
    return () => clearTimeout(timer);
  }, [src]);

  // Viewer store
  const cameraPreset = useViewerStore((s) => s.cameraPreset);
  const environment = useViewerStore((s) => s.environment);
  const autoRotate = useViewerStore((s) => s.autoRotate);
  const showWireframe = useViewerStore((s) => s.showWireframe);
  const showGrid = useViewerStore((s) => s.showGrid);
  const showStats = useViewerStore((s) => s.showStats);
  const setCameraPreset = useViewerStore((s) => s.setCameraPreset);
  const setEnvironment = useViewerStore((s) => s.setEnvironment);
  const toggleAutoRotate = useViewerStore((s) => s.toggleAutoRotate);
  const toggleWireframe = useViewerStore((s) => s.toggleWireframe);
  const toggleGrid = useViewerStore((s) => s.toggleGrid);
  const toggleStats = useViewerStore((s) => s.toggleStats);
  const triggerCameraReset = useViewerStore((s) => s.triggerCameraReset);

  const handleReset = () => {
    orbitControlsRef.current?.reset?.();
    triggerCameraReset();
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const handleSnapshot = () => {
    const canvas = containerRef.current?.querySelector('canvas');
    if (!canvas) {
      toast.error('שגיאה בצילום', 'Canvas not found');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `pixel2plastic-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success('צילום נשמר!', 'התמונה ירדה למחשב');
    } catch (err) {
      console.error('Snapshot failed:', err);
      toast.error('שגיאה בצילום', 'Snapshot failed');
    }
  };

  // Subscribe to live state for badge display
  const watertight = useStudioStore((s) => s.watertight);
  const multiColorEnabled = usePersonalizeStore((s) => s.multiColorEnabled);
  const partColors = usePersonalizeStore((s) => s.partColors);
  const engravingEnabled = usePersonalizeStore((s) => s.engravingEnabled);
  const engravingText = usePersonalizeStore((s) => s.engravingText);
  const logoEnabled = usePersonalizeStore((s) => s.logoEnabled);
  const logoDataUrl = usePersonalizeStore((s) => s.logoDataUrl);
  const editStyle = useEditingStore((s) => s.style);
  const editDetail = useEditingStore((s) => s.detail);

  return (
    <div
      ref={containerRef}
      className="relative rounded-3xl overflow-hidden touch-none"
      style={{ backgroundColor: 'var(--bg-tertiary)', minHeight: '500px', height: 'calc(100vh - 140px)' }}
      onWheel={(e) => e.stopPropagation()}
    >
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
          <div className="text-center space-y-3">
            <div
              className="w-12 h-12 border-2 border-t-transparent rounded-full animate-spin mx-auto"
              style={{ borderColor: 'var(--accent)' }}
            />
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
              טוען מודל... Loading 3D
            </p>
          </div>
        </div>
      )}

      <Canvas
        shadows
        camera={{ position: [0, 1.5, 4], fov: 35 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.2}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-5, 5, -5]} intensity={0.3} />

          <Environment preset={environment} />

          <Bounds key={src} fit clip observe margin={1.5}>
            <ModelGroup src={src} onStats={setStats} />
          </Bounds>

          {showGrid && (
            <gridHelper args={[10, 20, 0xff6b35, 0x444444]} position={[0, -0.5, 0]} />
          )}

          <ContactShadows position={[0, -0.01, 0]} opacity={0.5} scale={6} blur={2.5} far={2} />

          <PresetAngleController orbitRef={orbitControlsRef} />

          <OrbitControls
            ref={orbitControlsRef}
            enablePan={false}
            enableZoom={true}
            zoomSpeed={1.2}
            rotateSpeed={1.0}
            minDistance={0.5}
            maxDistance={25}
            autoRotate={autoRotate}
            autoRotateSpeed={1.0}
            enableDamping
            dampingFactor={0.07}
            makeDefault
          />
        </Suspense>
      </Canvas>

      {/* Preview watermark */}
      <div
        className="absolute top-4 left-4 px-2 py-1 rounded-md text-xs font-medium z-20 pointer-events-none"
        style={{ backgroundColor: 'rgba(0,0,0,0.4)', color: 'rgba(255,255,255,0.7)' }}
      >
        תצוגה מקדימה · Preview · 3D
      </div>

      {/* Environment selector (top-left, below preview badge) */}
      <div className="absolute top-12 left-4 z-20">
        <select
          value={environment}
          onChange={(e) => setEnvironment(e.target.value as EnvironmentPreset)}
          className="text-xs rounded-md px-2 py-1 backdrop-blur outline-none cursor-pointer"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'white', border: 'none' }}
        >
          {ENVIRONMENT_PRESETS.map((env) => (
            <option key={env.key} value={env.key} style={{ background: '#1a1a1a' }}>
              {env.emoji} {env.labelHe}
            </option>
          ))}
        </select>
      </div>

      {/* Print-readiness badge (below environment selector) */}
      {watertight !== null && (
        <div
          className="absolute top-[84px] left-4 px-2 py-1 rounded-md text-xs font-semibold z-20 pointer-events-none backdrop-blur"
          style={{
            backgroundColor: watertight ? 'rgba(22,163,74,0.85)' : 'rgba(217,119,6,0.85)',
            color: 'white',
          }}
        >
          {watertight ? '✓ מוכן להדפסה · Print-ready' : '⚠️ ידרוש תיקון קל · Needs repair'}
        </div>
      )}

      {/* Live edit badges (top-right, but pushed down to avoid view toggles) */}
      <div className="absolute top-4 right-16 flex flex-wrap gap-1 max-w-[240px] justify-end z-20 pointer-events-none">
        {editStyle !== 'realistic' && <Badge>🎨 {editStyle}</Badge>}
        {editDetail !== 'standard' && <Badge>🔻 {editDetail}-poly</Badge>}
        {multiColorEnabled && Object.keys(partColors).length > 0 && <Badge>🌈 multi-color</Badge>}
        {engravingEnabled && engravingText.trim() && (
          <Badge>✍️ &quot;{engravingText.slice(0, 12)}&quot;</Badge>
        )}
        {logoEnabled && logoDataUrl && <Badge>🖼️ לוגו</Badge>}
      </div>

      {/* Top-right: View toggles (wireframe / grid / stats) */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <ToolbarButton active={showWireframe} onClick={toggleWireframe} title="Wireframe">
          <Grid3x3 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton active={showGrid} onClick={toggleGrid} title="Grid">
          <LayoutGrid className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton active={showStats} onClick={toggleStats} title="Stats">
          <BarChart3 className="w-4 h-4" />
        </ToolbarButton>
      </div>

      {/* Camera preset bar (bottom-center) */}
      <div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1 rounded-full p-1 backdrop-blur"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      >
        {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => {
          const preset = CAMERA_PRESETS[key];
          const isActive = cameraPreset === key;
          return (
            <button
              key={key}
              onClick={() => setCameraPreset(key)}
              title={preset.labelEn}
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all hover:scale-110"
              style={{
                backgroundColor: isActive ? 'var(--accent)' : 'transparent',
                color: 'white',
              }}
            >
              {preset.icon}
            </button>
          );
        })}
      </div>

      {/* Bottom-right: Action toolbar */}
      <div className="absolute bottom-4 right-4 flex gap-2 z-20">
        <ControlButton onClick={toggleAutoRotate} title={autoRotate ? 'Pause rotation' : 'Play rotation'}>
          {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </ControlButton>
        <ControlButton onClick={handleSnapshot} title="Snapshot">
          <Camera className="w-4 h-4" />
        </ControlButton>
        <ControlButton onClick={handleReset} title="Reset view">
          <RotateCcw className="w-4 h-4" />
        </ControlButton>
        <ControlButton onClick={handleFullscreen} title="Fullscreen">
          <Maximize2 className="w-4 h-4" />
        </ControlButton>
      </div>

      {/* Stats overlay (bottom-left) */}
      <StatsDisplay stats={stats} />
    </div>
  );
}

function StatsDisplay({ stats }: { stats: ModelStats | null }) {
  const showStats = useViewerStore((s) => s.showStats);
  if (!showStats || !stats) return null;
  return (
    <div
      className="absolute bottom-4 left-4 z-20 rounded-xl px-3 py-2 backdrop-blur"
      style={{
        backgroundColor: 'rgba(0,0,0,0.6)',
        color: 'white',
        fontSize: 11,
        fontFamily: 'JetBrains Mono, monospace',
        lineHeight: 1.5,
      }}
    >
      <div>📊 {stats.vertices.toLocaleString()} verts</div>
      <div>△ {stats.triangles.toLocaleString()} tris</div>
      <div>🎨 {stats.materials} materials</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="text-[10px] px-2 py-1 rounded-full font-bold backdrop-blur"
      style={{ backgroundColor: 'rgba(255,107,53,0.92)', color: 'white' }}
    >
      {children}
    </span>
  );
}

function ControlButton({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-sm transition-all duration-200 hover:scale-110"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'white' }}
    >
      {children}
    </button>
  );
}

function ToolbarButton({
  children,
  onClick,
  title,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  active: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-sm transition-all duration-200 hover:scale-110"
      style={{
        backgroundColor: active ? 'var(--accent)' : 'rgba(0,0,0,0.5)',
        color: 'white',
      }}
    >
      {children}
    </button>
  );
}

/**
 * Preset angle controller — rotates the camera around the model using
 * OrbitControls' azimuthal/polar angles. Preserves the user's zoom level
 * so it doesn't fight with the mouse wheel.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function PresetAngleController({ orbitRef }: { orbitRef: React.MutableRefObject<any> }) {
  const cameraPreset = useViewerStore((s) => s.cameraPreset);
  const cameraResetCounter = useViewerStore((s) => s.cameraResetCounter);
  const targetAzimuthRef = useRef<number | null>(null);
  const targetPolarRef = useRef<number | null>(null);

  // Map each preset to (azimuth, polar) angles in radians
  // azimuth: horizontal rotation around Y axis (0 = front, +PI/2 = right side)
  // polar:   vertical rotation from Y axis (0 = top, PI/2 = equator, PI = bottom)
  useEffect(() => {
    const ANGLES: Record<string, { azimuth: number; polar: number }> = {
      'three-quarter': { azimuth: Math.PI / 4, polar: Math.PI / 2.7 }, // 45° around, slight tilt down
      front:           { azimuth: 0,           polar: Math.PI / 2 },    // front, eye-level
      side:            { azimuth: Math.PI / 2, polar: Math.PI / 2 },    // 90°, eye-level
      back:            { azimuth: Math.PI,     polar: Math.PI / 2 },    // 180°, eye-level
      top:             { azimuth: 0,           polar: 0.001 },          // straight down
    };
    const a = ANGLES[cameraPreset] ?? ANGLES['three-quarter'];
    targetAzimuthRef.current = a.azimuth;
    targetPolarRef.current = a.polar;
  }, [cameraPreset, cameraResetCounter]);

  useFrame(() => {
    const orbit = orbitRef.current;
    if (!orbit || targetAzimuthRef.current === null || targetPolarRef.current === null) return;

    const curA = orbit.getAzimuthalAngle();
    const curP = orbit.getPolarAngle();
    const targetA = targetAzimuthRef.current;
    const targetP = targetPolarRef.current;

    const diffA = targetA - curA;
    const diffP = targetP - curP;

    // Snap if very close — release control to user
    if (Math.abs(diffA) < 0.01 && Math.abs(diffP) < 0.01) {
      targetAzimuthRef.current = null;
      targetPolarRef.current = null;
      return;
    }

    // Lerp toward target. Set spherical via direct camera positioning.
    const newA = curA + diffA * 0.1;
    const newP = curP + diffP * 0.1;

    // Calculate camera position at current distance with new angles
    const target = orbit.target;
    const distance = orbit.object.position.distanceTo(target);
    const sinP = Math.sin(newP);
    orbit.object.position.set(
      target.x + distance * sinP * Math.sin(newA),
      target.y + distance * Math.cos(newP),
      target.z + distance * sinP * Math.cos(newA)
    );
    orbit.update();
  });

  return null;
}

/**
 * The actual 3D model + all customizations as children.
 */
function ModelGroup({ src, onStats }: { src: string; onStats?: (stats: ModelStats) => void }) {
  const groupRef = useRef<THREE.Group>(null!);
  const { scene } = useGLTF(src);

  // Clone the scene so we don't mutate the cached one
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  // Real mesh analysis (volume, dimensions, watertight) — once per model.
  // Feeds real numbers into pricing instead of the hardcoded placeholders.
  useEffect(() => {
    if (!clonedScene) return;
    const analysis = analyzeObject(clonedScene);
    if (!analysis || analysis.bbox.y <= 0 || analysis.volumeUnits <= 0) return;
    const cmPerUnit = 10 / analysis.bbox.y; // pricing convention: scale 1.0 = 10cm tall
    useStudioStore.getState().setMeshAnalysis({
      volumeCm3At10cm: analysis.volumeUnits * cmPerUnit ** 3,
      dims: analysis.bbox,
      watertight: analysis.watertight,
    });
  }, [clonedScene]);

  const editStyle = useEditingStore((s) => s.style);
  const editDetail = useEditingStore((s) => s.detail);
  const editPose = useEditingStore((s) => s.pose);
  const multiColorEnabled = usePersonalizeStore((s) => s.multiColorEnabled);
  const partColors = usePersonalizeStore((s) => s.partColors);
  const engravingEnabled = usePersonalizeStore((s) => s.engravingEnabled);
  const engravingText = usePersonalizeStore((s) => s.engravingText);
  const engravingPosition = usePersonalizeStore((s) => s.engravingPosition);
  const engravingStyle = usePersonalizeStore((s) => s.engravingStyle);
  const logoEnabled = usePersonalizeStore((s) => s.logoEnabled);
  const logoDataUrl = usePersonalizeStore((s) => s.logoDataUrl);
  const logoPosition = usePersonalizeStore((s) => s.logoPosition);
  const showWireframe = useViewerStore((s) => s.showWireframe);

  // Apply style/material/color modifications to the cloned scene
  useEffect(() => {
    if (!clonedScene) return;

    const meshes: THREE.Mesh[] = [];
    clonedScene.traverse((child) => {
      if (child instanceof THREE.Mesh) meshes.push(child);
    });

    const partKeys = Object.keys(partColors);

    meshes.forEach((mesh, idx) => {
      if (!mesh.material) return;

      const baseMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      let newMat: THREE.Material;

      switch (editStyle) {
        case 'voronoi':
          newMat = new THREE.MeshStandardMaterial({
            color: 0xff6b35,
            wireframe: true,
            metalness: 0.2,
            roughness: 0.4,
          });
          break;

        case 'cartoon':
          newMat = new THREE.MeshToonMaterial({
            color: getColorFromBase(baseMat) ?? 0xffffff,
          });
          break;

        case 'sculpture':
          newMat = new THREE.MeshStandardMaterial({
            color: 0xc7c0b8,
            metalness: 0.1,
            roughness: 0.85,
            flatShading: true,
          });
          break;

        case 'lego':
          newMat = new THREE.MeshStandardMaterial({
            color: getColorFromBase(baseMat) ?? 0xffd60a,
            metalness: 0.0,
            roughness: 0.3,
            flatShading: true,
          });
          break;

        case 'voxel':
          newMat = new THREE.MeshStandardMaterial({
            color: getColorFromBase(baseMat) ?? 0xffffff,
            flatShading: true,
            metalness: 0.0,
            roughness: 0.6,
          });
          break;

        case 'realistic':
        default:
          newMat = baseMat.clone();
          break;
      }

      // Apply multi-color override
      if (multiColorEnabled && partKeys.length > 0) {
        const partKey = partKeys[idx % partKeys.length];
        const colorId = partColors[partKey];
        const colorDef = COLORS.find((c) => c.id === colorId);
        if (colorDef && 'color' in newMat) {
          (newMat as THREE.MeshStandardMaterial).color = new THREE.Color(colorDef.hex);
        }
      }

      mesh.material = newMat;

      // Apply detail-based modifications
      if (editDetail === 'low') {
        if (idx > 0 && idx % 3 === 0 && mesh.geometry.attributes.position.count < 1000) {
          mesh.visible = false;
        } else {
          mesh.visible = true;
        }
      } else {
        mesh.visible = true;
      }

      if (editDetail === 'low' && 'flatShading' in newMat) {
        (newMat as THREE.MeshStandardMaterial).flatShading = true;
        newMat.needsUpdate = true;
      }

      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });

    // Wireframe overlay handling
    meshes.forEach((mesh) => {
      // Remove any existing wireframe overlay
      const overlays = mesh.children.filter((c) => c.userData?.wireframeOverlay);
      overlays.forEach((c) => {
        mesh.remove(c);
        const m = c as THREE.Mesh;
        if (m.material) {
          const mat = Array.isArray(m.material) ? m.material : [m.material];
          mat.forEach((mm) => mm.dispose());
        }
      });

      if (showWireframe) {
        const wireframeMaterial = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          wireframe: true,
          transparent: true,
          opacity: 0.15,
          depthTest: true,
        });
        const wireframeMesh = new THREE.Mesh(mesh.geometry, wireframeMaterial);
        wireframeMesh.userData.wireframeOverlay = true;
        mesh.add(wireframeMesh);
      }
    });

    // Compute stats
    let totalVertices = 0;
    let totalTriangles = 0;
    const materialsSet = new Set<THREE.Material>();
    meshes.forEach((mesh) => {
      const pos = mesh.geometry.attributes.position;
      if (pos) totalVertices += pos.count;
      if (mesh.geometry.index) {
        totalTriangles += mesh.geometry.index.count / 3;
      } else if (pos) {
        totalTriangles += pos.count / 3;
      }
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => materialsSet.add(m));
      }
    });

    if (onStats) {
      onStats({
        vertices: totalVertices,
        triangles: Math.round(totalTriangles),
        materials: materialsSet.size,
      });
    }
  }, [clonedScene, editStyle, editDetail, multiColorEnabled, partColors, showWireframe, onStats]);

  // Pose: rotate/tilt the whole model based on pose key
  useFrame(() => {
    if (!groupRef.current) return;
    const target = getPoseRotation(editPose);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, target.x, 0.08);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, target.z, 0.08);
  });

  return (
    <group>
      <group ref={groupRef}>
        <Center>
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <primitive object={clonedScene as any} />
        </Center>
      </group>

      {engravingEnabled && engravingText.trim() && (
        <EngravingText3D
          text={engravingText}
          position={engravingPosition}
          embossed={engravingStyle === 'embossed'}
        />
      )}

      {logoEnabled && logoDataUrl && <LogoDecal dataUrl={logoDataUrl} position={logoPosition} />}
    </group>
  );
}

function getColorFromBase(mat: THREE.Material): number | null {
  if ('color' in mat && (mat as THREE.MeshStandardMaterial).color instanceof THREE.Color) {
    return (mat as THREE.MeshStandardMaterial).color.getHex();
  }
  return null;
}

function getPoseRotation(pose: string): { x: number; z: number } {
  switch (pose) {
    case 'standing':
      return { x: 0, z: 0 };
    case 'sitting':
      return { x: 0.3, z: 0 };
    case 'action':
      return { x: -0.15, z: 0.25 };
    case 'default':
    default:
      return { x: 0, z: 0 };
  }
}

/**
 * Real 3D engraving text rendered with drei's Text (Troika, supports Hebrew).
 */
function EngravingText3D({
  text,
  position,
  embossed,
}: {
  text: string;
  position: string;
  embossed: boolean;
}) {
  const positionMap: Record<string, [number, number, number]> = {
    front: [0, 0, 0.9],
    back: [0, 0, -0.9],
    top: [0, 1.2, 0],
    bottom: [0, -0.8, 0],
  };
  const rotationMap: Record<string, [number, number, number]> = {
    front: [0, 0, 0],
    back: [0, Math.PI, 0],
    top: [-Math.PI / 2, 0, 0],
    bottom: [Math.PI / 2, 0, 0],
  };

  const pos = positionMap[position] ?? positionMap.front;
  const rot = rotationMap[position] ?? rotationMap.front;

  return (
    <group position={pos} rotation={rot}>
      <BillboardText text={text} embossed={embossed} />
    </group>
  );
}

function BillboardText({ text, embossed }: { text: string; embossed: boolean }) {
  return (
    <Text
      font="https://fonts.gstatic.com/s/heebo/v25/NGS6v5_NC0k9P9H4TbVTYn1.ttf"
      fontSize={0.18}
      color={embossed ? '#FF6B35' : '#222222'}
      anchorX="center"
      anchorY="middle"
      outlineWidth={embossed ? 0.008 : 0}
      outlineColor={embossed ? '#000' : 'transparent'}
      maxWidth={2}
    >
      {text}
    </Text>
  );
}

/**
 * Logo as a textured plane positioned on the model.
 */
function LogoDecal({ dataUrl, position }: { dataUrl: string; position: string }) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(dataUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      setTexture(tex);
    });
  }, [dataUrl]);

  const positionMap: Record<string, [number, number, number]> = {
    front: [0, 0.2, 0.85],
    back: [0, 0.2, -0.85],
    top: [0, 1.1, 0],
    bottom: [0, -0.7, 0],
  };
  const rotationMap: Record<string, [number, number, number]> = {
    front: [0, 0, 0],
    back: [0, Math.PI, 0],
    top: [-Math.PI / 2, 0, 0],
    bottom: [Math.PI / 2, 0, 0],
  };

  if (!texture) return null;

  const pos = positionMap[position] ?? positionMap.front;
  const rot = rotationMap[position] ?? rotationMap.front;

  return (
    <mesh position={pos} rotation={rot}>
      <planeGeometry args={[0.4, 0.4]} />
      <meshBasicMaterial map={texture} transparent />
    </mesh>
  );
}

// Preload GLB models so re-opening the studio is faster
useGLTF.preload('https://modelviewer.dev/shared-assets/models/Astronaut.glb');
useGLTF.preload('https://modelviewer.dev/shared-assets/models/Horse.glb');
useGLTF.preload('https://modelviewer.dev/shared-assets/models/shishkebab.glb');
