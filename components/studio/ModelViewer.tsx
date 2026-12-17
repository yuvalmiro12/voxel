'use client';
import { createElement, useEffect, useRef, useState } from 'react';
import { RotateCcw, Maximize2 } from 'lucide-react';
import { usePersonalizeStore } from '@/lib/store/personalize';
import { COLORS } from '@/lib/mock/personalize';

interface ModelViewerProps {
  src: string;
}

type ModelViewerEl = HTMLElement & {
  model?: {
    materials?: Array<{
      name: string;
      pbrMetallicRoughness?: {
        setBaseColorFactor?: (color: [number, number, number, number]) => void;
      };
    }>;
  };
  resetTurntableRotation?: () => void;
  jumpCameraToGoal?: () => void;
};

export function ModelViewer({ src }: ModelViewerProps) {
  const viewerRef = useRef<ModelViewerEl | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Subscribe to personalize state for live updates
  const multiColorEnabled = usePersonalizeStore((s) => s.multiColorEnabled);
  const partColors = usePersonalizeStore((s) => s.partColors);
  const engravingEnabled = usePersonalizeStore((s) => s.engravingEnabled);
  const engravingText = usePersonalizeStore((s) => s.engravingText);
  const engravingFont = usePersonalizeStore((s) => s.engravingFont);
  const engravingPosition = usePersonalizeStore((s) => s.engravingPosition);
  const engravingStyle = usePersonalizeStore((s) => s.engravingStyle);
  const logoEnabled = usePersonalizeStore((s) => s.logoEnabled);
  const logoDataUrl = usePersonalizeStore((s) => s.logoDataUrl);
  const logoPosition = usePersonalizeStore((s) => s.logoPosition);

  // Load the model-viewer custom element
  useEffect(() => {
    import('@google/model-viewer').catch(() => undefined);
  }, []);

  // Set up load listener
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    const handleLoad = () => setLoaded(true);
    el.addEventListener('load', handleLoad);
    return () => el.removeEventListener('load', handleLoad);
  }, [src]);

  // Apply multi-color via model-viewer's exposed Three.js material API
  useEffect(() => {
    if (!loaded) return;
    const el = viewerRef.current;
    if (!el?.model?.materials) return;

    const materials = el.model.materials;
    if (multiColorEnabled && Object.keys(partColors).length > 0) {
      const partKeys = Object.keys(partColors);
      materials.forEach((mat, idx) => {
        const partKey = partKeys[idx % partKeys.length];
        const colorId = partColors[partKey];
        const color = COLORS.find((c) => c.id === colorId);
        if (color && mat.pbrMetallicRoughness?.setBaseColorFactor) {
          const rgb = hexToRgb(color.hex);
          mat.pbrMetallicRoughness.setBaseColorFactor([
            rgb.r / 255,
            rgb.g / 255,
            rgb.b / 255,
            1,
          ]);
        }
      });
    } else {
      materials.forEach((mat) => {
        if (mat.pbrMetallicRoughness?.setBaseColorFactor) {
          mat.pbrMetallicRoughness.setBaseColorFactor([1, 1, 1, 1]);
        }
      });
    }
  }, [loaded, multiColorEnabled, partColors]);

  const resetCamera = () => {
    viewerRef.current?.resetTurntableRotation?.();
    viewerRef.current?.jumpCameraToGoal?.();
  };

  const toggleFullscreen = () => {
    const el = viewerRef.current?.parentElement;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const showEngravingOverlay = engravingEnabled && engravingText.trim().length > 0;
  const showLogoOverlay = logoEnabled && !!logoDataUrl;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ModelViewerElement = (props: Record<string, unknown>) => createElement('model-viewer' as any, props);

  return (
    <div
      className="relative rounded-3xl overflow-hidden"
      style={{ backgroundColor: 'var(--bg-tertiary)', minHeight: '500px' }}
    >
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <div className="text-center space-y-3">
            <div
              className="w-12 h-12 border-2 border-t-transparent rounded-full animate-spin mx-auto"
              style={{ borderColor: 'var(--accent)' }}
            />
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
              טוען מודל... Loading
            </p>
          </div>
        </div>
      )}

      <ModelViewerElement
        ref={viewerRef}
        src={src}
        alt="3D model preview"
        camera-controls=""
        auto-rotate=""
        auto-rotate-delay="2000"
        shadow-intensity="1.5"
        shadow-softness="0.8"
        exposure="1.2"
        tone-mapping="commerce"
        environment-image="neutral"
        ar=""
        ar-modes="webxr scene-viewer quick-look"
        loading="eager"
        reveal="auto"
        style={{
          width: '100%',
          height: '500px',
          backgroundColor: 'transparent',
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.5s ease',
        }}
      />

      {/* Engraving overlay — 2D simulated for now */}
      {showEngravingOverlay && (
        <EngravingOverlay
          text={engravingText}
          font={engravingFont}
          position={engravingPosition}
          style={engravingStyle}
        />
      )}

      {/* Logo overlay */}
      {showLogoOverlay && logoDataUrl && (
        <LogoOverlay dataUrl={logoDataUrl} position={logoPosition} />
      )}

      {/* Floating controls */}
      {loaded && (
        <div className="absolute bottom-4 right-4 flex gap-2 z-20">
          <ControlButton onClick={resetCamera} title="Reset view">
            <RotateCcw className="w-4 h-4" />
          </ControlButton>
          <ControlButton onClick={toggleFullscreen} title="Fullscreen">
            <Maximize2 className="w-4 h-4" />
          </ControlButton>
        </div>
      )}

      {/* Preview watermark */}
      <div
        className="absolute top-4 left-4 px-2 py-1 rounded-md text-xs font-medium z-20"
        style={{ backgroundColor: 'rgba(0,0,0,0.4)', color: 'rgba(255,255,255,0.7)' }}
      >
        תצוגה מקדימה · Preview
      </div>

      {/* Live edit indicators */}
      {(multiColorEnabled || showEngravingOverlay || showLogoOverlay) && (
        <div className="absolute top-4 right-4 flex flex-wrap gap-1 max-w-[200px] justify-end z-20">
          {multiColorEnabled && Object.keys(partColors).length > 0 && (
            <span
              className="text-[10px] px-2 py-1 rounded-full font-bold backdrop-blur"
              style={{ backgroundColor: 'rgba(255,107,53,0.9)', color: 'white' }}
            >
              🎨 צבעים מרובים
            </span>
          )}
          {showEngravingOverlay && (
            <span
              className="text-[10px] px-2 py-1 rounded-full font-bold backdrop-blur"
              style={{ backgroundColor: 'rgba(255,107,53,0.9)', color: 'white' }}
            >
              ✍️ חריטה
            </span>
          )}
          {showLogoOverlay && (
            <span
              className="text-[10px] px-2 py-1 rounded-full font-bold backdrop-blur"
              style={{ backgroundColor: 'rgba(255,107,53,0.9)', color: 'white' }}
            >
              🖼️ לוגו
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function EngravingOverlay({
  text,
  font,
  position,
  style,
}: {
  text: string;
  font: string;
  position: string;
  style: string;
}) {
  const positionStyles: Record<string, React.CSSProperties> = {
    front: { bottom: '20%', left: '50%', transform: 'translateX(-50%)' },
    back: { top: '20%', left: '50%', transform: 'translateX(-50%)' },
    bottom: { bottom: '10%', left: '50%', transform: 'translateX(-50%) rotateX(60deg)' },
    top: { top: '10%', left: '50%', transform: 'translateX(-50%) rotateX(-60deg)' },
  };

  const fontFamily =
    font === 'classic'
      ? 'Georgia, serif'
      : font === 'bold'
        ? 'Inter, sans-serif'
        : font === 'handwriting'
          ? 'Brush Script MT, cursive'
          : 'Inter, sans-serif';

  return (
    <div
      className="absolute pointer-events-none z-10"
      style={positionStyles[position] ?? positionStyles.front}
    >
      <div
        className="px-3 py-1 rounded-md backdrop-blur"
        style={{
          fontFamily,
          fontWeight: font === 'bold' ? 900 : 700,
          fontSize: '22px',
          color: style === 'engraved' ? 'rgba(255,107,53,0.7)' : 'rgba(255,107,53,1)',
          textShadow:
            style === 'embossed'
              ? '2px 2px 0 rgba(0,0,0,0.4), -1px -1px 0 rgba(255,255,255,0.3)'
              : 'inset 0 0 4px rgba(0,0,0,0.4)',
          backgroundColor: 'rgba(0,0,0,0.15)',
          WebkitTextStroke: style === 'engraved' ? '1px rgba(0,0,0,0.3)' : 'none',
          letterSpacing: '0.05em',
        }}
      >
        {text}
      </div>
    </div>
  );
}

function LogoOverlay({ dataUrl, position }: { dataUrl: string; position: string }) {
  const positionStyles: Record<string, React.CSSProperties> = {
    front: { bottom: '15%', left: '50%', transform: 'translateX(-50%)' },
    back: { top: '15%', left: '50%', transform: 'translateX(-50%)' },
    bottom: { bottom: '5%', left: '50%', transform: 'translateX(-50%)' },
    top: { top: '5%', left: '50%', transform: 'translateX(-50%)' },
  };

  return (
    <div
      className="absolute pointer-events-none z-10"
      style={positionStyles[position] ?? positionStyles.front}
    >
      <div
        className="w-16 h-16 rounded-lg overflow-hidden border-2"
        style={{
          backgroundColor: 'rgba(255,255,255,0.9)',
          borderColor: 'var(--accent)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dataUrl} alt="Logo" className="w-full h-full object-contain" />
      </div>
    </div>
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

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return { r: (num >> 16) & 0xff, g: (num >> 8) & 0xff, b: num & 0xff };
}
