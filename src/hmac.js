// The checks from the course project (hmac_core.py), ported to the browser.
// Same packet fields, same order of checks, same 30 second limit.
const MAX_AGE = 30;
const encoder = new TextEncoder();
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

export const createKey = () =>
  crypto.subtle.importKey('raw', crypto.getRandomValues(new Uint8Array(32)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);

export const computeTag = async (key, { message, nonce, time }) =>
  hex(await crypto.subtle.sign('HMAC', key, encoder.encode(JSON.stringify([message, nonce, time]))));

export async function createPacket(key, message, age = 0) {
  const packet = {
    message,
    nonce: hex(crypto.getRandomValues(new Uint8Array(16))),
    time: Math.floor(Date.now() / 1000) - age,
  };
  return { ...packet, tag: await computeTag(key, packet) };
}

// Returns the index of the check that rejected the packet, or -1 if all passed.
export async function verify(key, packet, usedNonces) {
  const expected = await computeTag(key, packet);
  let failedAt = -1;
  if (expected !== packet.tag) failedAt = 0;
  else if (Math.abs(Date.now() / 1000 - packet.time) > MAX_AGE) failedAt = 1;
  else if (usedNonces.has(packet.nonce)) failedAt = 2;
  else usedNonces.add(packet.nonce);
  return { expected, failedAt };
}
