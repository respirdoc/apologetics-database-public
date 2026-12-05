/**
 * Shared LIVE-PREVIEW OAuth client (server-only — NEVER import from the client).
 *
 * The sandbox serves each live preview on a dynamic `https://*.grok-sandbox.com`
 * URL, which can't be pre-registered per app. The broker instead exposes ONE
 * shared "preview" client that accepts any
 * `https://*.grok-sandbox.com/api/auth/oauth2/callback/*`
 * (broker: `app-builder-deployer/auth/src/preview-oauth.ts`). When deployed the
 * deployer injects a per-app `GROK_AUTH_*` that overrides the preview client
 * (see `server.ts`).
 *
 * The client secret is not in source. `GROK_AUTH_CLIENT_SECRET` (per-app) wins
 * over `GROK_PREVIEW_CLIENT_SECRET` (shared preview client). Both must match the
 * broker, which stores only the secret's `base64url(SHA-256)` hash in its Vercel
 * env. If neither variable is set, broker sign-in stays off.
 */
export const PREVIEW_CLIENT_ID = "grok_preview";

/** Per-app secret wins over the shared preview secret. */
export const GROK_CLIENT_SECRET_ENV_KEYS = [
  "GROK_AUTH_CLIENT_SECRET",
  "GROK_PREVIEW_CLIENT_SECRET",
] as const;

/** Per-app client id wins over the shared preview client id. */
export const GROK_CLIENT_ID_ENV_KEYS = [
  "GROK_AUTH_CLIENT_ID",
  "GROK_PREVIEW_CLIENT_ID",
] as const;

/** Shown when broker OAuth was requested but no client secret is configured. */
export const MISSING_BROKER_CLIENT_SECRET =
  "Broker sign-in is disabled: set GROK_AUTH_CLIENT_SECRET or GROK_PREVIEW_CLIENT_SECRET.";

function envSource(
  env: Record<string, string | undefined> | undefined,
): Record<string, string | undefined> {
  if (env) return env;
  return typeof process === "undefined" ? {} : process.env;
}

function readFirst(
  keys: readonly string[],
  env: Record<string, string | undefined>,
): string | undefined {
  for (const key of keys) {
    const value = env[key]?.trim();
    if (value) return value;
  }
  return undefined;
}

/**
 * Broker client secret from the process environment, or `undefined` when unset.
 * Never falls back to a built-in value.
 */
export function readGrokClientSecret(
  env?: Record<string, string | undefined>,
): string | undefined {
  return readFirst(GROK_CLIENT_SECRET_ENV_KEYS, envSource(env));
}

/** Broker client id. The public preview id is the last resort, not a secret. */
export function readGrokClientId(env?: Record<string, string | undefined>): string {
  return readFirst(GROK_CLIENT_ID_ENV_KEYS, envSource(env)) ?? PREVIEW_CLIENT_ID;
}

/**
 * Why broker sign-in cannot start, or `null` when it can.
 * Auth explicitly off and a missing secret are both fail-closed, with different text.
 */
export function brokerSignInUnavailableMessage(options: {
  authDisabled: boolean;
  clientSecret: string | undefined;
}): string | null {
  if (options.authDisabled) return "Sign-in is disabled (VITE_AUTH_ENABLED=false).";
  if (!options.clientSecret?.trim()) return MISSING_BROKER_CLIENT_SECRET;
  return null;
}

/** The shared auth broker issuer (OIDC discovery lives under it). */
export const GROK_ISSUER_DEFAULT = "https://auth.grok.me";

/**
 * Host patterns whose callbacks the preview client accepts. Better Auth derives
 * the live preview's real origin from the request host and validates it against
 * this list (wildcard-matched), so the OAuth `redirect_uri` becomes the concrete
 * `https://<preview-host>/api/auth/oauth2/callback/...` the broker allows.
 */
export const PREVIEW_ALLOWED_HOSTS = ["*.grok-sandbox.com"] as const;
