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

function uint32ToBytes(num) {
  const buf = new Uint8Array(4);
  new DataView(buf.buffer).setUint32(0, num, false);
  return buf;
}

function stringToBytes(str) {
  return new TextEncoder().encode(str);
}

function concatBytes(...arrays) {
  const totalLength = arrays.reduce((acc, arr) => acc + arr.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const arr of arrays) {
    result.set(arr, offset);
    offset += arr.length;
  }
  return result;
}

function encodeOpenSSHString(bytes) {
  return concatBytes(uint32ToBytes(bytes.length), bytes);
}

function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function wrapPemLines(base64Str, lineLength = 70) {
  const lines = [];
  for (let i = 0; i < base64Str.length; i += lineLength) {
    lines.push(base64Str.slice(i, i + lineLength));
  }
  return lines.join("\n");
}

function base64UrlToBytes(b64url) {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function generateEd25519KeyPair(comment = "user@cloudflare-ssh") {
  const keyPair = await crypto.subtle.generateKey(
    { name: "Ed25519" },
    true,
    ["sign", "verify"]
  );

  const publicJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
  const privateJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);

  const pubKeyRaw = base64UrlToBytes(publicJwk.x);
  const privSeedRaw = base64UrlToBytes(privateJwk.d);

  const keyTypeBytes = stringToBytes("ssh-ed25519");
  const publicKeyBlob = concatBytes(
    encodeOpenSSHString(keyTypeBytes),
    encodeOpenSSHString(pubKeyRaw)
  );
  const publicKeyOpenSSH = `ssh-ed25519 ${bytesToBase64(publicKeyBlob)} ${comment}`.trim();

  const magic = stringToBytes("openssh-key-v1\0");
  const cipherName = encodeOpenSSHString(stringToBytes("none"));
  const kdfName = encodeOpenSSHString(stringToBytes("none"));
  const kdfOptions = encodeOpenSSHString(new Uint8Array(0));
  const numKeys = uint32ToBytes(1);
  const encodedPubBlob = encodeOpenSSHString(publicKeyBlob);

  const checkInt = crypto.getRandomValues(new Uint8Array(4));
  const privKey64 = concatBytes(privSeedRaw, pubKeyRaw);
  const commentBytes = stringToBytes(comment);

  let privateSection = concatBytes(
    checkInt,
    checkInt,
    encodeOpenSSHString(keyTypeBytes),
    encodeOpenSSHString(pubKeyRaw),
    encodeOpenSSHString(privKey64),
    encodeOpenSSHString(commentBytes)
  );

  const blockSize = 8;
  const padLen = blockSize - (privateSection.length % blockSize);
  const padding = new Uint8Array(padLen);
  for (let i = 0; i < padLen; i++) {
    padding[i] = i + 1;
  }
  privateSection = concatBytes(privateSection, padding);

  const fullPrivateBlob = concatBytes(
    magic,
    cipherName,
    kdfName,
    kdfOptions,
    numKeys,
    encodedPubBlob,
    encodeOpenSSHString(privateSection)
  );

  const privateKeyOpenSSH =
    `-----BEGIN OPENSSH PRIVATE KEY-----\n` +
    `${wrapPemLines(bytesToBase64(fullPrivateBlob))}\n` +
    `-----END OPENSSH PRIVATE KEY-----\n`;

  return {
    algorithm: "Ed25519",
    comment,
    publicKey: publicKeyOpenSSH,
    privateKey: privateKeyOpenSSH,
    publicFilename: "id_ed25519.pub",
    privateFilename: "id_ed25519",
  };
}

export async function onRequestGet(context) {
  if (!checkAuth(context)) return unauthorizedResponse();
  return methodNotActive();
}

export async function onRequestPost(context) {
  if (!checkAuth(context)) return unauthorizedResponse();

  try {
    let comment = "deploy@server";
    const contentType = context.request.headers.get("Content-Type") || "";
    if (contentType.includes("application/json")) {
      const body = await context.request.json().catch(() => ({}));
      if (body && typeof body.comment === "string" && body.comment.trim() !== "") {
        comment = body.comment.trim().replace(/[\r\n]/g, "");
      }
    }

    const keys = await generateEd25519KeyPair(comment);

    return new Response(
      JSON.stringify({
        status: "success",
        version: API_VERSION,
        data: keys,
      }),
      {
        status: 201,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        status: "error",
        message: "Errore durante la generazione della coppia di chiavi SSH",
        details: err.message,
        version: API_VERSION,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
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
