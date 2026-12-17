/**
 * Tripo AI API wrapper (image → 3D).
 *
 * When env.tripo.enabled is false (default), all methods return mock data.
 * The real path (upload → create task → poll) runs SERVER-SIDE only, because
 * TRIPO_API_KEY is server-only — call it from app/api/generate/route.ts.
 *
 * Docs: https://platform.tripo3d.ai/docs/api  ·  base = https://api.tripo3d.ai/v2/openapi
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
}

interface TripoTaskResponse {
  task_id: string;
  status: 'queued' | 'running' | 'success' | 'failed' | 'banned' | 'expired';
  progress?: number;
  output?: {
    model?: string;
    pbr_model?: string;
    rendered_image?: string;
  };
}

const POLL_INTERVAL_MS = 2500;
const POLL_TIMEOUT_MS = 120_000;

class TripoClient {
  private apiKey: string | undefined;
  private apiUrl: string;
  enabled: boolean;

  constructor() {
    this.apiKey = env.tripo.apiKey;
    this.apiUrl = env.tripo.apiUrl;
    this.enabled = env.tripo.enabled && !!this.apiKey;
  }

  private authHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${this.apiKey}` };
  }

  /** Upload an image, returning Tripo's image token. */
  private async uploadImage(file: File): Promise<{ token: string; type: string }> {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${this.apiUrl}/upload`, {
      method: 'POST',
      headers: this.authHeaders(),
      body: form,
    });
    const json = await res.json();
    if (json.code !== 0) throw new Error(`Tripo upload failed: ${json.code} ${json.message ?? ''}`);
    const ext = (file.type.split('/')[1] || 'jpeg').replace('jpeg', 'jpg');
    return { token: json.data.image_token, type: ext };
  }

  /** Create an image_to_model task, returning its id. */
  private async createTask(token: string, type: string, input: GenerateInput): Promise<string> {
    const res = await fetch(`${this.apiUrl}/task`, {
      method: 'POST',
      headers: { ...this.authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'image_to_model',
        file: { type, file_token: token },
        ...(input.style ? { style: input.style } : {}),
      }),
    });
    const json = await res.json();
    if (json.code !== 0) throw new Error(`Tripo task create failed: ${json.code} ${json.message ?? ''}`);
    return json.data.task_id as string;
  }

  /** Poll a task until it succeeds (or fails / times out), returning the GLB URL. */
  private async pollUntilDone(taskId: string): Promise<string> {
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    while (Date.now() < deadline) {
      const task = await this.getTask(taskId);
      if (task.status === 'success') {
        const url = task.output?.pbr_model ?? task.output?.model;
        if (!url) throw new Error('Tripo task succeeded but returned no model URL');
        return url;
      }
      if (task.status === 'failed' || task.status === 'banned' || task.status === 'expired') {
        throw new Error(`Tripo task ${task.status}`);
      }
      await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
    }
    throw new Error('Tripo task timed out');
  }

  private async realGenerate(input: GenerateInput): Promise<MockModel> {
    if (!input.imageFile) throw new Error('Tripo generate requires an image file');
    const { token, type } = await this.uploadImage(input.imageFile);
    const taskId = await this.createTask(token, type, input);
    const glbUrl = await this.pollUntilDone(taskId);
    return {
      // Reuse MockModel shape. Volume/weight/print-time are slicer outputs we
      // don't have yet — placeholders refined later by the print-prep pipeline.
      id: taskId,
      url: glbUrl,
      name: 'Your model',
      volume_cm3: 20,
      weight_g: 30,
      print_time_hours: 4,
    };
  }

  /**
   * Generate a 3D model from an image. In mock mode returns a random MOCK_MODELS
   * entry after ~9s. In real mode uploads + polls Tripo (server-side only).
   */
  async generate(input: GenerateInput): Promise<MockModel> {
    if (!this.enabled) {
      logger.info('TripoClient.generate: mock mode');
      return this.mockGenerate();
    }
    logger.info('TripoClient.generate: real API call', { style: input.style, detail: input.detail });
    return this.realGenerate(input);
  }

  /** Regenerate with edit params. Real mode requires the base image again. */
  async regenerate(input: GenerateInput & { magicBrushPrompt?: string }): Promise<MockModel> {
    if (!this.enabled) {
      return this.mockRegenerate();
    }
    logger.info('TripoClient.regenerate: real API call', {
      style: input.style,
      detail: input.detail,
      hasPrompt: !!input.magicBrushPrompt,
    });
    return this.realGenerate(input);
  }

  /** Poll task status. Used for async generations. */
  async getTask(taskId: string): Promise<TripoTaskResponse> {
    if (!this.enabled) {
      return { task_id: taskId, status: 'success', output: { model: MOCK_MODELS[0].url } };
    }
    const res = await fetch(`${this.apiUrl}/task/${taskId}`, { headers: this.authHeaders() });
    const json = await res.json();
    if (json.code !== 0) throw new Error(`Tripo getTask failed: ${json.code} ${json.message ?? ''}`);
    return { task_id: taskId, ...json.data } as TripoTaskResponse;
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

export const tripo = new TripoClient();
