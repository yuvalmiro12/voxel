import * as THREE from 'three';

/**
 * Real mesh analysis for 3D-print pricing and print-readiness.
 *
 * - volumeUnits: enclosed volume in mesh units³ (signed tetrahedron sum).
 *   Correct for closed meshes; a reasonable approximation otherwise.
 * - bbox: world-space bounding box dimensions in mesh units.
 * - watertight: true when every edge is shared by exactly 2 triangles
 *   (2-manifold) — the key requirement for slicing/printing.
 */
export interface MeshAnalysis {
  volumeUnits: number;
  bbox: { x: number; y: number; z: number };
  watertight: boolean;
}

export function analyzeObject(root: THREE.Object3D): MeshAnalysis | null {
  root.updateMatrixWorld(true);

  let volume = 0;
  const edgeCounts = new Map<string, number>();
  let hasGeometry = false;

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const cross = new THREE.Vector3();

  // Vertices are matched by rounded position so non-indexed geometry
  // (duplicated verts per face) still counts shared edges correctly.
  const keyOf = (v: THREE.Vector3) =>
    `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;

  root.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.geometry) return;
    const geom = child.geometry as THREE.BufferGeometry;
    const pos = geom.attributes.position;
    if (!pos) return;
    hasGeometry = true;

    const index = geom.index;
    const triCount = index ? index.count / 3 : pos.count / 3;

    for (let i = 0; i < triCount; i++) {
      const a = index ? index.getX(i * 3) : i * 3;
      const b = index ? index.getX(i * 3 + 1) : i * 3 + 1;
      const c = index ? index.getX(i * 3 + 2) : i * 3 + 2;

      vA.fromBufferAttribute(pos, a).applyMatrix4(child.matrixWorld);
      vB.fromBufferAttribute(pos, b).applyMatrix4(child.matrixWorld);
      vC.fromBufferAttribute(pos, c).applyMatrix4(child.matrixWorld);

      volume += vA.dot(cross.crossVectors(vB, vC)) / 6;

      const ka = keyOf(vA);
      const kb = keyOf(vB);
      const kc = keyOf(vC);
      const edges: Array<[string, string]> = [[ka, kb], [kb, kc], [kc, ka]];
      for (const [k1, k2] of edges) {
        const key = k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
        edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1);
      }
    }
  });

  if (!hasGeometry) return null;

  let watertight = true;
  for (const count of edgeCounts.values()) {
    if (count !== 2) {
      watertight = false;
      break;
    }
  }

  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());

  return {
    volumeUnits: Math.abs(volume),
    bbox: { x: size.x, y: size.y, z: size.z },
    watertight,
  };
}
