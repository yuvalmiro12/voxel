/**
 * InstantMesh integration — image → 3D model via a Modal GPU worker.
 *
 * Drop-in replacement for the Tripo client: same generate/regenerate/getTask
 * interface so route.ts needs minimal changes.
 *
 * Real path (server-side only):
 *   1. Convert File → base64
 *   2. POST to Modal web endpoint  →  { glb: "<base64>" }
 *   3. Return MockModel with a data-URL for immediate 3D preview
 *
 * Mock path (default when NEXT_PUBLIC_INSTANTMESH_ENABLED is not set):
 *   Returns a random entry from MOCK_MODELS after a realistic delay.
 *
 * Deploy the worker first:
 *   pip install modal && modal deploy modal_worker/app.py
 * Then set in .env.local:
 *   NEXT_PUBLIC_INSTANTMESH_ENABLED=true
 *   INSTANTMESH_ENDPOINT_URL=https://<your-app>.modal.run/generate
 *   INSTANTMESH_TOKEN=<modal-token>   # optional — set if endpoint is private
 */
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';
import { MOCK_MODELS, MockModel } from '@/lib/mock/models';
import type { ModelStyle, DetailLevel } from '@/lib/mock/styles';

interface GenerateInput {
  imageFile?: File;
  imageUrl?: string;
  style?: ModelStyle;
  detail?: DetailLevel;
  magicBrushPrompt?: string;
}

interface ModalResponse {
  glb?: string;
  format?: string;
  error?: string;
}

const REQUEST_TIMEOUT_MS = 180_000; // 3 min — covers cold-start + inference

class InstantMeshClient {
  enabled: boolean;

  constructor() {
    this.enabled = env.instantmesh.enabled && !!env.instantmesh.endpointUrl;
  }

  async generate(input: GenerateInput): Promise<MockModel> {
    if (!this.enabled) {
      logger.info('InstantMeshClient.generate: mock mode');
      return this.mockGenerate();
    }
    logger.info('InstantMeshClient.generate: calling Modal endpoint');
    return this.realGenerate(input);
  }

  async regenerate(input: GenerateInput): Promise<MockModel> {
    if (!this.enabled) return this.mockRegenerate();
    logger.info('InstantMeshClient.regenerate: calling Modal endpoint');
    return this.realGenerate(input);
  }

  /** Compatibility shim — InstantMesh is synchronous, no separate task polling. */
  async getTask(taskId: string): Promise<{ task_id: string; status: 'success' }> {
    return { task_id: taskId, status: 'success' };
  }

  // ---------------------------------------------------------------------------
  // Private
  // ---------------------------------------------------------------------------

  private async realGenerate(input: GenerateInput): Promise<MockModel> {
    if (!input.imageFile) throw new Error('InstantMesh requires an image File');

    const arrayBuffer = await input.imageFile.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString('base64');

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (env.instantmesh.token) headers['Authorization'] = `Bearer ${env.instantmesh.token}`;

    const res = await fetch(env.instantmesh.endpointUrl!, {
      method: 'POST',
      headers,
      body: JSON.stringify({ image: base64Image }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`InstantMesh endpoint HTTP ${res.status}: ${text.slice(0, 500)}`);
    }

    const json = (await res.json()) as ModalResponse;
    if (json.error || !json.glb) {
      throw new Error(`InstantMesh inference failed: ${json.error ?? 'no GLB in response'}`);
    }

    // Embed the GLB as a data URL so the 3D viewer renders it immediately,
    // regardless of whether Convex file storage is connected.
    const glbUrl = `data:model/gltf-binary;base64,${json.glb}`;
    const jobId = `instantmesh-${input.imageFile.name}-${input.imageFile.size}`;

    return {
      id: jobId,
      url: glbUrl,
      name: input.imageFile.name.replace(/\.[^.]+$/, '') || 'Your model',
      volume_cm3: 20,
      weight_g: 30,
      print_time_hours: 4,
    };
  }

  // ===== Mocks =====

  private async mockGenerate(): Promise<MockModel> {
    const steps = [2000, 2500, 2500, 2000];
    for (const delay of steps) await new Promise((r) => setTimeout(r, delay));
    return MOCK_MODELS[Math.floor(Math.random() * MOCK_MODELS.length)];
  }

  private async mockRegenerate(): Promise<MockModel> {
    for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 1500));
    return MOCK_MODELS[Math.floor(Math.random() * MOCK_MODELS.length)];
  }
}

export const instantmesh = new InstantMeshClient();
