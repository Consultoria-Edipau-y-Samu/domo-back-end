import { APIGatewayProxyEvent } from "aws-lambda";
// --- CORS helpers ------------------------------------------------------------

const ALLOWED_ORIGINS = [
  "https://domoapp.mx",
  "https://www.domoapp.mx",
  "http://localhost:3000", // local dev
];

export const corsHeaders = (event: APIGatewayProxyEvent) => {
  const reqOrigin = event.headers?.origin || event.headers?.Origin || "";
  const origin = ALLOWED_ORIGINS.includes(reqOrigin) ? reqOrigin : "";
  return {
    ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
};

export const preflightHeaders = (event: APIGatewayProxyEvent) => {
  const h = corsHeaders(event);
  // Echo requested headers if provided; otherwise allow a safe superset
  const acrh =
    event.headers?.["access-control-request-headers"] ||
    event.headers?.["Access-Control-Request-Headers"] ||
    "content-type,authorization";
  return {
    ...h,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": acrh,
    "Access-Control-Max-Age": "600",
  };
};

// --- Cookie/JWT helpers ------------------------------------------------------

export const sameSiteFor = (event: APIGatewayProxyEvent): "Lax" | "None" => {
  const o = event.headers?.origin || event.headers?.Origin || "";
  return /^http:\/\/localhost(:\d+)?$/i.test(o) ? "None" : "Lax";
};

export const getTokenFromEvent = (e: any): string | null => {
  // v1: headers.cookie / v2 or Lambda URL: event.cookies (array)
  const headerCookie = e.headers?.cookie ?? e.headers?.Cookie ?? "";
  const allCookies = [headerCookie, ...(Array.isArray(e.cookies) ? e.cookies : [])].join("; ");

  // match __Host-auth_token OR auth_token (case-insensitive)
  const m = allCookies.match(/(?:^|;\s*)(?:__Host-auth_token|auth_token)=([^;]+)/i);
  if (!m) return null;

  const raw = m[1].trim();
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

export const setAuthCookie = (token: string, sameSite: "Lax" | "None") => {
  // host-only (sin Domain), Secure, Path=/, SameSite dinámico por origen
  return `__Host-auth_token=${token}; HttpOnly; Secure; Path=/; Max-Age=3600; SameSite=${sameSite}`;
};

export const clearAuthCookie = (sameSite: "Lax" | "None") => {
  return `__Host-auth_token=; HttpOnly; Secure; Path=/; Max-Age=0; SameSite=${sameSite}`;
};
