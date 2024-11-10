# Auth0 (replaced)

Original auth provider for SmartCards. The dev tenant was suspended and
maintaining a hosted Auth0 instance is overkill for a hackathon demo, so
auth was replaced with a minimal email + password system on Neon
(`lib/auth.ts`, `app/api/auth/*`).

Files in this folder:

- `proxy.ts` — the Next.js middleware that wrapped every request with
  `auth0.middleware()`. Replaced by direct cookie checks via
  `getCurrentUser()` in each server component / API route.
- `auth0.ts` — the `Auth0Client` singleton from `@auth0/nextjs-auth0`.

To restore Auth0:
1. Move both files back to their original locations
   (`proxy.ts` at the project root, `auth0.ts` at `lib/auth0.ts`).
2. `npm install @auth0/nextjs-auth0`
3. Set `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`,
   `AUTH0_SECRET`, `APP_BASE_URL` env vars.
4. Replace `getCurrentUser()` calls with `auth0.getSession()` again.
