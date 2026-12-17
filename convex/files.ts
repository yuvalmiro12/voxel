/**
 * Convex File Storage helpers — used for uploaded source images, engraving
 * assets, and re-hosting GLBs returned by Tripo.
 *
 * Upload flow (client): call `generateUploadUrl`, POST the file to that URL,
 * receive a `storageId`, then store the id on the relevant row.
 * Docs: https://docs.convex.dev/file-storage/upload-files
 */
import { query, mutation, action } from './_generated/server';
import { v } from 'convex/values';

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => ctx.storage.generateUploadUrl(),
});

export const getUrl = query({
  args: { storageId: v.id('_storage') },
  handler: async (ctx, { storageId }) => ctx.storage.getUrl(storageId),
});

/**
 * Fetch a remote file (e.g. a Tripo GLB) and store it in Convex storage,
 * returning the new storageId. Runs in an action since it does network I/O.
 */
export const ingestFromUrl = action({
  args: { url: v.string() },
  handler: async (ctx, { url }) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
    const blob = await res.blob();
    return await ctx.storage.store(blob);
  },
});
