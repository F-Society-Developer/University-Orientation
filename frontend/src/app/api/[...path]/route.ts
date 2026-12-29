import { cookies } from "next/headers";

// Relais vers l'API FastAPI : le navigateur reste sur la même origine (pas de CORS)
// et seules les routes utiles au site sont ouvertes, jamais /admin.
// Le jeton de connexion reste dans un cookie que le JavaScript de la page ne peut pas lire.
const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";
const SESSION = "session";

const ALLOWED: Record<string, RegExp> = {
  GET: /^\/(auth\/me|predictions|catalog\/(options|brands(\/[^/]+\/models(\/[^/]+)?)?))$/,
  POST: /^\/(auth\/(register|verify-email|resend-otp|login|logout)|predictions(\/[\w-]+\/feedback)?)$/,
};

const problem = (status: number, detail: string) => Response.json({ detail }, { status });

function send(path: string, method: string, body?: string, token?: string | null) {
  return fetch(API_URL + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
}

// Compte partagé des visiteurs sans compte (GUEST_EMAIL et GUEST_PASSWORD).
let guestToken: string | null = null;

async function loginGuest() {
  const { GUEST_EMAIL: email, GUEST_PASSWORD: password } = process.env;
  guestToken = null;
  if (!email || !password) return null;
  const response = await send("/auth/login", "POST", JSON.stringify({ email, password }));
  if (response.ok) guestToken = (await response.json()).access_token;
  else console.error(`Connexion du compte visiteur refusée (${response.status}).`);
  return guestToken;
}

/** Date de fin inscrite dans le jeton : le cookie disparaît en même temps que lui. */
function expiry(token: string) {
  const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
  return new Date(payload.exp * 1000);
}

async function relay(request: Request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, "");
  if (!ALLOWED[request.method]?.test(path)) return problem(404, "Adresse inconnue.");

  const jar = await cookies();
  const session = jar.get(SESSION)?.value;
  const body = request.method === "POST" ? await request.text() : undefined;

  if (path === "/auth/logout") {
    jar.delete(SESSION);
    return Response.json(null);
  }
  if (path === "/auth/me" && !session) return Response.json(null);

  // L'historique du compte visiteur mélange tous les visiteurs : il n'est jamais montré.
  if (path === "/predictions" && request.method === "GET" && !session) {
    return problem(401, "Connectez-vous pour voir votre historique.");
  }

  try {
    if (path === "/auth/login") {
      const response = await send(path, "POST", body);
      if (!response.ok) return forward(response);
      const { access_token: token } = await response.json();
      const secure = (request.headers.get("x-forwarded-proto") ?? url.protocol).startsWith("https");
      jar.set(SESSION, token, { httpOnly: true, sameSite: "lax", secure, path: "/", expires: expiry(token) });
      return Response.json(null);
    }

    if (path === "/auth/me" || path.startsWith("/predictions")) {
      let response = await send(path + url.search, request.method, body, session ?? guestToken ?? (await loginGuest()));
      if (response.status !== 401) return forward(response);

      if (session) {
        jar.delete(SESSION);
        return path === "/auth/me"
          ? Response.json(null)
          : problem(401, "Votre session a expiré. Reconnectez-vous, ou recommencez pour continuer sans compte.");
      }
      // Le jeton visiteur a expiré : une seule nouvelle tentative.
      const token = await loginGuest();
      if (token) response = await send(path, request.method, body, token);
      return response.status === 401
        ? problem(401, "L'estimation sans compte n'est pas activée sur ce serveur.")
        : forward(response);
    }

    return forward(await send(path, request.method, body));
  } catch {
    return problem(502, "Le service ne répond pas. Réessayez dans un instant.");
  }
}

async function forward(response: Response) {
  return new Response(await response.text(), {
    status: response.status,
    headers: { "Content-Type": response.headers.get("Content-Type") ?? "application/json" },
  });
}

export { relay as GET, relay as POST };
