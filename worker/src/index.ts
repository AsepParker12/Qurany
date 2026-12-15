// Proxy Quran Foundation untuk Qurany.
//
// Worker ini satu-satunya tempat client_secret disimpan. APK tidak pernah
// melihat secret atau token Quran Foundation, APK hanya bicara ke Worker ini.
//
// Endpoint yang dibuka, sengaja sedikit:
//   GET /health
//   GET /v1/resources/translations
//   GET /v1/resources/tafsirs
//   GET /v1/resources/chapter_reciters
//   GET /v1/resources/sync?bootstrap=true&resources=...&per_page=100
//   GET /v1/resources/sync?sync_token=...&resources=...
//   GET /v1/resources/snapshots/{group}/{id}
//
// Secret dipasang lewat wrangler secret put, bukan ditulis di kode:
//   QF_CLIENT_ID, QF_CLIENT_SECRET
// Variabel biasa di wrangler.toml:
//   QF_ENV = "production" atau "prelive"

export interface Env {
  QF_CLIENT_ID: string;
  QF_CLIENT_SECRET: string;
  QF_ENV?: string;
  ALLOWED_ORIGIN?: string;
}

const SCOPES =
  "content.sync.read content.translations.read content.tafsirs.read content.audio.read content.quran.read";

const SYNC_GROUPS = new Set([
  "quran_core",
  "mushafs",
  "translations",
  "tafsirs",
  "chapter_recitations",
]);

const LIST_ROUTES: Record<string, string> = {
  "/v1/resources/translations": "/resources/translations",
  "/v1/resources/tafsirs": "/resources/tafsirs",
  "/v1/resources/chapter_reciters": "/resources/chapter_reciters",
};

// Rate limit sederhana per IP di memori isolate. Isolate Cloudflare bisa
// berganti, jadi ini rem kasar, bukan kuota pasti. Cukup untuk proxy pribadi.
const RATE_LIMIT = 120;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

function bases(env: Env) {
  if (env.QF_ENV === "prelive") {
    return {
      auth: "https://prelive-oauth2.quran.foundation",
      content: "https://apis-prelive.quran.foundation/content/api/v4",
    };
  }
  return {
    auth: "https://oauth2.quran.foundation",
    content: "https://apis.quran.foundation/content/api/v4",
  };
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function accessToken(env: Env): Promise<string> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.value;
  }
  const { auth } = bases(env);
  const basic = btoa(`${env.QF_CLIENT_ID}:${env.QF_CLIENT_SECRET}`);
  const response = await fetch(`${auth}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: SCOPES,
    }),
  });
  if (!response.ok) {
    // Hanya kode error OAuth yang diteruskan, misalnya invalid_client
    // atau invalid_scope. Nilai secret dan token tidak pernah ikut.
    let oauthError = "unknown";
    try {
      const body = (await response.json()) as { error?: unknown };
      if (typeof body.error === "string" && /^[a-z_]+$/.test(body.error)) {
        oauthError = body.error;
      }
    } catch {
      // Badan respons bukan JSON, kode status saja yang dilaporkan.
    }
    throw new Error(`token:${response.status}:${oauthError}`);
  }
  const data = (await response.json()) as {
    access_token: string;
    expires_in?: number;
  };
  cachedToken = {
    value: data.access_token,
    expiresAt: now + (data.expires_in ?? 3600) * 1000,
  };
  return cachedToken.value;
}

function corsHeaders(env: Env): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN ?? "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
    "Access-Control-Expose-Headers": "ETag",
  };
}

function json(env: Env, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(env) },
  });
}

// Filter resources hanya boleh grup yang Qurany pakai, dengan ID angka
// atau tanda bintang. Ini menahan proxy dipakai mengambil resource lain.
export function validResourcesFilter(value: string): boolean {
  if (!value || value.length > 500) return false;
  return value.split(";").every((part) => {
    const match = /^([a-z_]+):(\*|[0-9]+(,[0-9]+)*)$/.exec(part.trim());
    return match !== null && SYNC_GROUPS.has(match[1]);
  });
}

async function proxyGet(
  env: Env,
  upstreamPath: string,
  request: Request,
): Promise<Response> {
  const { content } = bases(env);
  const token = await accessToken(env);
  const headers: Record<string, string> = {
    "x-auth-token": token,
    "x-client-id": env.QF_CLIENT_ID,
    Accept: "application/json",
  };
  const ifNoneMatch = request.headers.get("If-None-Match");
  if (ifNoneMatch) headers["If-None-Match"] = ifNoneMatch;

  const upstream = await fetch(`${content}${upstreamPath}`, { headers });
  const responseHeaders = new Headers(corsHeaders(env));
  const contentType = upstream.headers.get("Content-Type");
  if (contentType) responseHeaders.set("Content-Type", contentType);
  const etag = upstream.headers.get("ETag");
  if (etag) responseHeaders.set("ETag", etag);
  responseHeaders.set("Cache-Control", "no-store");
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }
    if (request.method !== "GET") {
      return json(env, { error: "method_not_allowed" }, 405);
    }
    if (url.pathname === "/health") {
      return json(env, {
        ok: true,
        service: "qurany-proxy",
        environment: env.QF_ENV === "prelive" ? "prelive" : "production",
        configured: Boolean(env.QF_CLIENT_ID && env.QF_CLIENT_SECRET),
      });
    }

    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    if (rateLimited(ip)) {
      return json(env, { error: "rate_limited" }, 429);
    }
    if (!env.QF_CLIENT_ID || !env.QF_CLIENT_SECRET) {
      return json(env, { error: "proxy_not_configured" }, 503);
    }

    try {
      const listPath = LIST_ROUTES[url.pathname];
      if (listPath) {
        const language = url.searchParams.get("language");
        const query = language
          ? `?language=${encodeURIComponent(language)}`
          : "";
        return await proxyGet(env, `${listPath}${query}`, request);
      }

      if (url.pathname === "/v1/resources/sync") {
        const resources = url.searchParams.get("resources");
        const cursor = url.searchParams.get("cursor");
        if (!cursor && (!resources || !validResourcesFilter(resources))) {
          return json(env, { error: "invalid_resources_filter" }, 400);
        }
        const params = new URLSearchParams();
        for (const key of [
          "bootstrap",
          "resources",
          "sync_token",
          "cursor",
          "per_page",
        ]) {
          const value = url.searchParams.get(key);
          if (value !== null) params.set(key, value);
        }
        return await proxyGet(env, `/resources/sync?${params}`, request);
      }

      const snapshot = /^\/v1\/resources\/snapshots\/([a-z_]+)\/([0-9]+)$/.exec(
        url.pathname,
      );
      if (snapshot) {
        if (!SYNC_GROUPS.has(snapshot[1])) {
          return json(env, { error: "group_not_allowed" }, 400);
        }
        return await proxyGet(
          env,
          `/resources/snapshots/${snapshot[1]}/${snapshot[2]}`,
          request,
        );
      }

      return json(env, { error: "not_found" }, 404);
    } catch (error) {
      const detail =
        error instanceof Error && /^token:[0-9]+:[a-z_]+$/.test(error.message)
          ? error.message
          : "unknown";
      return json(env, { error: "upstream_failed", detail }, 502);
    }
  },
};
