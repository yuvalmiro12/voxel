import { NextRequest, NextResponse } from 'next/server';
import { replicate } from '@/lib/integrations/replicate';
import { convex } from '@/lib/integrations/convex';
import { logger } from '@/lib/logger';

/**
 * Generate (or regenerate) a 3D model from an uploaded image.
 * Runs server-side so Tripo credentials stay private. When Convex is enabled the
 * resulting model is persisted and its id returned as `convexModelId` so the
 * order flow can reference it without re-uploading.
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('image') as File | null;

    const style = (formData.get('style') as string) || undefined;
    const detail = (formData.get('detail') as string) || undefined;
    const pose = (formData.get('pose') as string) || undefined;
    const magicBrushPrompt = (formData.get('magicBrushPrompt') as string) || undefined;
    const isRegen = !!(style || detail || pose || magicBrushPrompt);

    if (!file && !isRegen) {
      return NextResponse.json({ error: 'image is required' }, { status: 400 });
    }

    const input = {
      imageFile: file ?? undefined,
      style: style as never,
      detail: detail as never,
    };
    const model = isRegen
      ? await replicate.regenerate({ ...input, magicBrushPrompt })
      : await replicate.generate(input);

    let convexModelId: string | undefined;
    if (convex.enabled) {
      try {
        convexModelId = await convex.persistModel({
          sourceImageUrl: '',
          glbUrl: model.url,
          name: model.name,
          style,
          detail,
          pose,
          magicBrushPrompt,
          tripoTaskId: model.id, // reused as generic job-id field
          volumeCm3: model.volume_cm3,
          weightG: model.weight_g,
          printTimeHours: model.print_time_hours,
        });
      } catch (err) {
        logger.warn('Convex persistModel failed', { err: String(err) });
      }
    }

    return NextResponse.json({ model: { ...model, convexModelId } });
  } catch (err) {
    logger.error('generate route failed', { err: String(err) });
    return NextResponse.json({ error: 'generation failed' }, { status: 500 });
  }
}
