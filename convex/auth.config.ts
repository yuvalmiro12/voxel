/**
 * Convex auth providers. Bridges Clerk JWTs into Convex so that
 * `ctx.auth.getUserIdentity()` resolves the signed-in Clerk user.
 *
 * Setup:
 *   1. In Clerk → JWT Templates, create a template named exactly "convex".
 *   2. Copy its Issuer URL into CLERK_JWT_ISSUER_DOMAIN.
 *   3. Set that var in the Convex dashboard (Settings → Environment Variables)
 *      AND in .env.local, then run `npx convex dev` to sync.
 *
 * Docs: https://docs.convex.dev/auth/clerk
 */
const authConfig = {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: 'convex',
    },
  ],
};

export default authConfig;
