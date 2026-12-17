import { create } from 'zustand';

export type CameraPreset = 'front' | 'side' | 'back' | 'three-quarter' | 'top';
export type EnvironmentPreset = 'studio' | 'sunset' | 'city' | 'forest' | 'park' | 'warehouse';

interface ViewerStore {
  cameraPreset: CameraPreset;
  environment: EnvironmentPreset;
  autoRotate: boolean;
  showWireframe: boolean;
  showGrid: boolean;
  showStats: boolean;
  cameraResetCounter: number; // bump to trigger reset

  setCameraPreset: (preset: CameraPreset) => void;
  setEnvironment: (env: EnvironmentPreset) => void;
  toggleAutoRotate: () => void;
  toggleWireframe: () => void;
  toggleGrid: () => void;
  toggleStats: () => void;
  triggerCameraReset: () => void;
}

export const useViewerStore = create<ViewerStore>((set) => ({
  cameraPreset: 'three-quarter',
  environment: 'studio',
  autoRotate: true,
  showWireframe: false,
  showGrid: false,
  showStats: false,
  cameraResetCounter: 0,

  setCameraPreset: (cameraPreset) => set({ cameraPreset, cameraResetCounter: 0 }),
  setEnvironment: (environment) => set({ environment }),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),
  toggleWireframe: () => set((s) => ({ showWireframe: !s.showWireframe })),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleStats: () => set((s) => ({ showStats: !s.showStats })),
  triggerCameraReset: () => set((s) => ({ cameraResetCounter: s.cameraResetCounter + 1 })),
}));

export const CAMERA_PRESETS: Record<
  CameraPreset,
  { position: [number, number, number]; target: [number, number, number]; labelHe: string; labelEn: string; icon: string }
> = {
  'three-quarter': { position: [3, 2, 3], target: [0, 0, 0], labelHe: '¾', labelEn: '3/4', icon: '◢' },
  front: { position: [0, 0, 4], target: [0, 0, 0], labelHe: 'קדמי', labelEn: 'Front', icon: '◯' },
  side: { position: [4, 0, 0], target: [0, 0, 0], labelHe: 'צד', labelEn: 'Side', icon: '◐' },
  back: { position: [0, 0, -4], target: [0, 0, 0], labelHe: 'אחורי', labelEn: 'Back', icon: '◑' },
  top: { position: [0, 4, 0.5], target: [0, 0, 0], labelHe: 'עליון', labelEn: 'Top', icon: '◤' },
};

export const ENVIRONMENT_PRESETS: { key: EnvironmentPreset; labelHe: string; labelEn: string; emoji: string }[] = [
  { key: 'studio', labelHe: 'סטודיו', labelEn: 'Studio', emoji: '💡' },
  { key: 'sunset', labelHe: 'שקיעה', labelEn: 'Sunset', emoji: '🌅' },
  { key: 'city', labelHe: 'עיר', labelEn: 'City', emoji: '🌃' },
  { key: 'forest', labelHe: 'יער', labelEn: 'Forest', emoji: '🌲' },
  { key: 'park', labelHe: 'פארק', labelEn: 'Park', emoji: '🌳' },
  { key: 'warehouse', labelHe: 'מחסן', labelEn: 'Warehouse', emoji: '🏭' },
];
