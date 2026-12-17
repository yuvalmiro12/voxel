/**
 * Replicate integration — image → 3D model via TRELLIS (firtoz/trellis).
 *
 * Set in .env.local to enable:
 *   NEXT_PUBLIC_REPLICATE_ENABLED=true
 *   REPLICATE_API_TOKEN=r8_...
 */
import Replicate from 'replicate';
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

const POLL_INTERVAL_MS = 3_000;

/**
 * Two quality tiers, both on Replicate:
 * - standard: firtoz/trellis — $0.035, ~40-60s. Default for every generation.
 * - high:     tencent/hunyuan-3d-3.1 (official) — higher geometry/texture
 *   quality, slower & pricier. Triggered by detail === 'high' (Edit panel).
 */
const MODELS = {
  standard: {
    version: 'e8f6c45206993f297372f5436b90350817bd9b4a0d52d2a76df50c1c8afa2b3c', // firtoz/trellis
    maxPolls: 40, // 2 minutes
    buildInput: (imageUri: string) => ({
      images: [imageUri],
      generate_model: true,
      generate_color: true,
      texture_size: 1024,
      mesh_simplify: 0.9,
      ss_sampling_steps: 25,
      slat_sampling_steps: 25,
    }),
  },
  high: {
    version: 'a2838628b41a2e0ee2eb19b3ea98a40d75f8d7639bf5a1ddd37ea299bb334854', // tencent/hunyuan-3d-3.1
    maxPolls: 160, // 8 minutes
    buildInput: (imageUri: string) => ({
      image: imageUri,
      generate_type: 'Normal', // textured model
      face_count: 200_000, // plenty for printing, light enough for the viewer
    }),
  },
} as const;

class ReplicateClient {
  enabled: boolean;
  private client: Replicate | null = null;

  constructor() {
    this.enabled = env.replicate.enabled && !!env.replicate.apiToken;
    if (this.enabled && env.replicate.apiToken) {
      this.client = new Replicate({ auth: env.replicate.apiToken });
    }
  }

  async generate(input: GenerateInput): Promise<MockModel> {
    if (!this.enabled) {
      logger.info('ReplicateClient.generate: mock mode');
      return this.mockGenerate();
    }
    logger.info('ReplicateClient.generate: calling Replicate firtoz/trellis');
    return this.realGenerate(input);
  }

  async regenerate(input: GenerateInput): Promise<MockModel> {
    if (!this.enabled) return this.mockRegenerate();
    logger.info('ReplicateClient.regenerate: calling Replicate firtoz/trellis');
    return this.realGenerate(input);
  }

  private async realGenerate(input: GenerateInput): Promise<MockModel> {
    if (!input.imageFile) throw new Error('Replicate client requires an image File');
    if (!this.client) throw new Error('Replicate client not initialized');

    // Convert image to data URI — accepted by the model
    const arrayBuffer = await input.imageFile.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = input.imageFile.type || 'image/png';
    const dataUri = `data:${mimeType};base64,${base64}`;

    // Quality tier: the Edit panel's detail=high routes to Hunyuan 3D 3.1
    const tier = input.detail === 'high' ? 'high' : 'standard';
    const model = MODELS[tier];
    logger.info(`ReplicateClient: image ${(arrayBuffer.byteLength / 1024).toFixed(1)}KB → creating prediction (tier=${tier})`);

    const prediction = await this.client.predictions.create({
      version: model.version,
      input: model.buildInput(dataUri),
    });
    logger.info(`ReplicateClient: prediction created id=${prediction.id} status=${prediction.status}`);

    // Poll until done
    let current = prediction;
    for (let i = 0; i < model.maxPolls; i++) {
      if (current.status === 'succeeded' || current.status === 'failed' || current.status === 'canceled') break;
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
      current = await this.client!.predictions.get(current.id);
      logger.info(`ReplicateClient: poll ${i + 1} — status ${current.status}`);
    }

    if (current.status !== 'succeeded') {
      throw new Error(`Replicate prediction ${current.status}: ${JSON.stringify(current.error ?? 'timeout')}`);
    }

    logger.info(`ReplicateClient: raw output = ${JSON.stringify(current.output)}`);

    const glbUrl = this.extractGlbUrl(current.output);
    if (!glbUrl) throw new Error(`No GLB URL in output: ${JSON.stringify(current.output)}`);

    const name = input.imageFile.name.replace(/\.[^.]+$/, '') || 'Your model';
    return { id: current.id, url: glbUrl, name, volume_cm3: 20, weight_g: 30, print_time_hours: 4 };
  }

  private extractGlbUrl(output: unknown): string | undefined {
    if (typeof output === 'string' && !output.endsWith('.mp4')) return output;
    if (output && typeof output === 'object' && !Array.isArray(output)) {
      const obj = output as Record<string, unknown>;
      // firtoz/trellis outputs model_file for the GLB
      const val = obj.model_file ?? obj.glb ?? obj.mesh ?? obj.model ?? obj.model_glb ?? obj.url;
      if (typeof val === 'string') return val;
    }
    if (Array.isArray(output)) {
      return (output as unknown[]).find((u): u is string => typeof u === 'string' && u.includes('.glb'));
    }
  }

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

export const replicate = new ReplicateClient();
