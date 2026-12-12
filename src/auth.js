const ACCOUNTS = [
  {
    email: "vicky.ravi26@gmail.com",
    salt: "d0d5e7fdfad0a80c28aaf4e58112f189",
    hash: "6f49baeb46c3962105603093116eab818de37ac16713de31e574a97f5346a3ae",
  },
  {
    email: "balavenkateshm2002@gmail.com",
    salt: "a03945aeda84fd050b5836698710355d",
    hash: "0500de7634548fdbb49af4f6a6a1616236055bfa850b700bdf1f483e7eaa8187",
  },
];

// Public client-side verifiers are a demo gate, not server-side authentication.
export async function verifyCredentials(email, password) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Login requires HTTPS or localhost. Please use the HTTPS site.");
  }
  const account = ACCOUNTS.find(
    (item) => item.email === email.trim().toLowerCase(),
  );
  if (!account) return null;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(account.salt),
      iterations: 210000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  const hash = Array.from(new Uint8Array(bits), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return hash === account.hash ? account.email : null;
}
