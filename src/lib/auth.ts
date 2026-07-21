import { storage } from "./storage";

const UNLOCK_KEY = "1juz:unlocked";

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

// Hash SHA-256 dari salt + passcode. Bukan keamanan sungguhan (data tetap
// terlihat via DevTools), hanya penghalang ringan sesuai PRD.
async function hashPasscode(passcode: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${passcode}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return toHex(digest);
}

export function hasPasscode(): boolean {
  return storage.getAuth() !== null;
}

export async function createPasscode(passcode: string): Promise<void> {
  const salt = randomSalt();
  const passcodeHash = await hashPasscode(passcode, salt);
  storage.setAuth({ passcodeHash, salt });
}

export async function verifyPasscode(passcode: string): Promise<boolean> {
  const auth = storage.getAuth();
  if (!auth) return false;
  const hash = await hashPasscode(passcode, auth.salt);
  return hash === auth.passcodeHash;
}

// Flag unlock disimpan di sessionStorage agar hilang saat tab ditutup.
export function setUnlocked(value: boolean): void {
  if (typeof window === "undefined") return;
  if (value) window.sessionStorage.setItem(UNLOCK_KEY, "1");
  else window.sessionStorage.removeItem(UNLOCK_KEY);
}

export function isUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(UNLOCK_KEY) === "1";
}
