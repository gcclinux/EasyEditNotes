// Robust UUID generator that works on localhost (secure context) and LAN IP (insecure context)
// Prefers crypto.randomUUID when available; falls back to crypto.getRandomValues, then Math.random.

export function generateId(): string {
  const g: any = globalThis as any;
  const c = g.crypto || g.msCrypto; // msCrypto for older Edge
  try {
    if (c && typeof c.randomUUID === 'function') {
      return c.randomUUID();
    }
  } catch {}
  // RFC4122 v4 using getRandomValues
  if (c && typeof c.getRandomValues === 'function') {
    const buf = new Uint8Array(16);
    c.getRandomValues(buf);
    // Set version and variant bits
    buf[6] = (buf[6] & 0x0f) | 0x40; // version 4
    buf[8] = (buf[8] & 0x3f) | 0x80; // variant 10
    const hex: string[] = [];
    for (let i = 0; i < 256; i++) hex[i] = (i + 0x100).toString(16).substring(1);
    return (
      hex[buf[0]] + hex[buf[1]] + hex[buf[2]] + hex[buf[3]] + '-' +
      hex[buf[4]] + hex[buf[5]] + '-' +
      hex[buf[6]] + hex[buf[7]] + '-' +
      hex[buf[8]] + hex[buf[9]] + '-' +
      hex[buf[10]] + hex[buf[11]] + hex[buf[12]] + hex[buf[13]] + hex[buf[14]] + hex[buf[15]]
    );
  }
  // Weak fallback (non-crypto); acceptable for local-only notes if needed
  let d = new Date().getTime();
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    d += performance.now();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (d + Math.random() * 16) % 16 | 0;
    d = Math.floor(d / 16);
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}
