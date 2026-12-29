// Relais vers l'API FastAPI : le navigateur reste sur la même origine (pas de CORS)
// et seules les routes utiles à l'estimation sont ouvertes, jamais /admin.
const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

const ALLOWED: Record<string, RegExp> = {
  GET: /^\/catalog\/(options|brands(\/[^/]+\/models(\/[^/]+)?)?)$/,
  POST: /^\/predictions(\/[\w-]+\/feedback)?$/,
};

async function relay(request: Request) {
  const path = new URL(request.url).pathname.replace(/^\/api/, "");
  if (!ALLOWED[request.method]?.test(path)) {
    return Response.json({ detail: "Adresse inconnue." }, { status: 404 });
  }

  try {
    const response = await fetch(API_URL + path, {
      method: request.method,
      headers: { "Content-Type": "application/json" },
      body: request.method === "POST" ? await request.text() : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    return new Response(await response.text(), {
      status: response.status,
      headers: { "Content-Type": response.headers.get("Content-Type") ?? "application/json" },
    });
  } catch {
    return Response.json(
      { detail: "Le service d'estimation ne répond pas. Réessayez dans un instant." },
      { status: 502 },
    );
  }
}

export { relay as GET, relay as POST };
