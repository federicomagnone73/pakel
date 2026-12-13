// Version: 20261213.192200

const API_VERSION = "20261213.192200";

function checkAuth(context) {
  const expectedToken = context.env.API_TOKEN;
  if (!expectedToken) return false;
  const authHeader = context.request.headers.get("Authorization") || "";
  return authHeader === `Bearer ${expectedToken}`;
}

function unauthorizedResponse() {
  return new Response(
    JSON.stringify({
      status: "error",
      message: "Non autorizzato: token mancante o non valido",
      version: API_VERSION,
    }),
    {
      status: 401,
      headers: { "Content-Type": "application/json" },
    }
  );
}

function methodNotActive() {
  return new Response(
    JSON.stringify({
      status: "error",
      message: "metodo non attivo",
      version: API_VERSION,
    }),
    {
      status: 405,
      headers: { "Content-Type": "application/json" },
    }
  );
}

export async function onRequestGet(context) {
  if (!checkAuth(context)) return unauthorizedResponse();

  return new Response(
    JSON.stringify({
      status: "online",
      service: "Cloudflare SSH Keygen API",
      version: API_VERSION,
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

export async function onRequestPost(context) {
  if (!checkAuth(context)) return unauthorizedResponse();
  return methodNotActive();
}

export async function onRequestPut(context) {
  if (!checkAuth(context)) return unauthorizedResponse();
  return methodNotActive();
}

export async function onRequestPatch(context) {
  if (!checkAuth(context)) return unauthorizedResponse();
  return methodNotActive();
}

export async function onRequestDelete(context) {
  if (!checkAuth(context)) return unauthorizedResponse();
  return methodNotActive();
}
