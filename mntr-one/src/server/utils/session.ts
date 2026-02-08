const SESSION_SECRET =
  process.env.SESSION_SECRET || "super-secret-key";

/* ================================
   Base64URL helpers (safe for cookies)
================================ */
function b64urlEncode(input: string): string {
  return btoa(input)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function b64urlDecode(input: string): string {
  input = input.replace(/-/g, "+").replace(/_/g, "/");
  while (input.length % 4 !== 0) input += "=";
  return atob(input);
}

/* ================================
   Crypto key
================================ */
async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/* ================================
   Create signed session token
================================ */
export async function createSession(payload: {
  id: string;
  role: string;
}): Promise<string> {
  const data = JSON.stringify(payload);
  const dataB64 = b64urlEncode(data);

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    await getKey(),
    new TextEncoder().encode(data)
  );

  const sigB64 = b64urlEncode(
    String.fromCharCode(...new Uint8Array(signatureBuffer))
  );

  return `${dataB64}.${sigB64}`;
}

/* ================================
   Verify signed session token
================================ */
export async function verifySession(
  token: string
): Promise<{ id: string; role: string } | null> {
  const [dataB64, sigB64] = token.split(".");
  if (!dataB64 || !sigB64) return null;

  let data: string;
  let signature: Uint8Array;

  try {
    data = b64urlDecode(dataB64);
    signature = Uint8Array.from(
      b64urlDecode(sigB64),
      (c) => c.charCodeAt(0)
    );
  } catch {
    return null; // malformed token
  }

  const isValid = await crypto.subtle.verify(
    "HMAC",
    await getKey(),
    signature,
    new TextEncoder().encode(data)
  );

  if (!isValid) return null;

  return JSON.parse(data);
}
