export type JWTPayload = Record<string, unknown> & { exp?: number };

const HASHES: Record<string, string> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

function decodePart(part: string): Record<string, unknown> {
  const binary = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** Troca o `exp` (em segundos Unix) e assina de novo com o algoritmo do próprio token. */
export async function reassinar(jwt: string, secret: string, exp: number) {
  const parts = jwt.trim().split(".");
  if (parts.length !== 3) {
    throw new Error("JWT inválido. Deve ter 3 partes separadas por pontos.");
  }

  let header: Record<string, unknown>;
  let payload: JWTPayload;
  try {
    header = decodePart(parts[0]);
    payload = decodePart(parts[1]);
  } catch {
    throw new Error("JWT inválido. Não foi possível ler o cabeçalho ou o payload.");
  }

  const hash = HASHES[String(header.alg)];
  if (!hash) {
    throw new Error(`Algoritmo ${header.alg} não suportado. Use HS256, HS384 ou HS512.`);
  }

  payload.exp = exp;
  const message = `${parts[0]}.${toBase64Url(encoder.encode(JSON.stringify(payload)))}`;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));

  return { jwt: `${message}.${toBase64Url(new Uint8Array(signature))}`, payload };
}
