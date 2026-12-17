/**
 * Type-safe environment variable access.
 * Throws at startup if a required var is missing in production.
 */

function bool(value: string | undefined): boolean {
  return value === 'true' || value === '1';
}

function optionalServer(key: string): string | undefined {
  if (typeof window !== 'undefined') return undefined; // Server-only
  return process.env[key] || undefined;
}

export const env = {
  // App
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'pixel2plastic',
  useRealApis: bool(process.env.NEXT_PUBLIC_USE_REAL_APIS),
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',

  // Convex — database, storage, server functions
  convex: {
    enabled: bool(process.env.NEXT_PUBLIC_CONVEX_ENABLED) && !!process.env.NEXT_PUBLIC_CONVEX_URL,
    url: process.env.NEXT_PUBLIC_CONVEX_URL,
  },

  // Clerk — authentication (bridged into Convex)
  clerk: {
    enabled: bool(process.env.NEXT_PUBLIC_CLERK_ENABLED) && !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    secretKey: optionalServer('CLERK_SECRET_KEY'),
    // The issuer domain of your Clerk JWT template named "convex" (e.g. https://xxx.clerk.accounts.dev)
    jwtIssuerDomain: process.env.NEXT_PUBLIC_CLERK_JWT_ISSUER_DOMAIN,
  },

  // Replicate — TRELLIS-2 image-to-3D generation (fishwowater/trellis2)
  replicate: {
    enabled: bool(process.env.NEXT_PUBLIC_REPLICATE_ENABLED),
    apiToken: optionalServer('REPLICATE_API_TOKEN'),
  },

  // InstantMesh — kept for reference; no longer used by the generate route
  instantmesh: {
    enabled: bool(process.env.NEXT_PUBLIC_INSTANTMESH_ENABLED),
    endpointUrl: optionalServer('INSTANTMESH_ENDPOINT_URL'),
    token: optionalServer('INSTANTMESH_TOKEN'),
  },

  // Tripo (kept for reference; no longer used by the generate route)
  tripo: {
    enabled: bool(process.env.NEXT_PUBLIC_TRIPO_ENABLED),
    apiKey: optionalServer('TRIPO_API_KEY'),
    apiUrl: optionalServer('TRIPO_API_URL') ?? 'https://api.tripo3d.ai/v2/openapi',
  },

  // Resend
  resend: {
    enabled: bool(process.env.NEXT_PUBLIC_RESEND_ENABLED),
    apiKey: optionalServer('RESEND_API_KEY'),
    fromEmail: optionalServer('RESEND_FROM_EMAIL') ?? 'orders@pixel2plastic.com',
  },

  // Cardcom — Israeli payment gateway (LowProfile v11)
  cardcom: {
    enabled: bool(process.env.NEXT_PUBLIC_CARDCOM_ENABLED),
    terminalNumber: optionalServer('CARDCOM_TERMINAL_NUMBER'),
    apiName: optionalServer('CARDCOM_API_NAME'),
    apiPassword: optionalServer('CARDCOM_API_PASSWORD'),
    apiUrl: optionalServer('CARDCOM_API_URL') ?? 'https://secure.cardcom.solutions/api/v11',
  },
};

/**
 * Check if all required env vars for production are present.
 * Call this at startup. Returns a list of missing vars (empty = OK).
 */
export function validateProductionEnv(): string[] {
  const missing: string[] = [];
  if (!env.isProduction) return missing;
  if (env.replicate.enabled && !env.replicate.apiToken) missing.push('REPLICATE_API_TOKEN');
  if (env.instantmesh.enabled && !env.instantmesh.endpointUrl) missing.push('INSTANTMESH_ENDPOINT_URL');
  if (env.tripo.enabled && !env.tripo.apiKey) missing.push('TRIPO_API_KEY');
  if (bool(process.env.NEXT_PUBLIC_CONVEX_ENABLED) && !env.convex.url) {
    missing.push('NEXT_PUBLIC_CONVEX_URL');
  }
  if (bool(process.env.NEXT_PUBLIC_CLERK_ENABLED)) {
    if (!env.clerk.publishableKey) missing.push('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY');
    if (!env.clerk.secretKey) missing.push('CLERK_SECRET_KEY');
    if (!env.clerk.jwtIssuerDomain) missing.push('NEXT_PUBLIC_CLERK_JWT_ISSUER_DOMAIN');
  }
  if (env.cardcom.enabled) {
    if (!env.cardcom.terminalNumber) missing.push('CARDCOM_TERMINAL_NUMBER');
    if (!env.cardcom.apiName) missing.push('CARDCOM_API_NAME');
    if (!env.cardcom.apiPassword) missing.push('CARDCOM_API_PASSWORD');
  }
  if (env.resend.enabled && !env.resend.apiKey) missing.push('RESEND_API_KEY');
  return missing;
}
