import type { UserRole } from "@/types/eduflow";

export interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  studentProfileId?: string;
  iat: number;
  exp: number;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function createSessionToken(payload: Omit<TokenPayload, "iat" | "exp">): string {
  const now = Date.now();
  const full: TokenPayload = {
    ...payload,
    iat: now,
    exp: now + WEEK_MS,
  };
  return btoa(JSON.stringify(full));
}

export function parseSessionToken(token: string | null): TokenPayload | null {
  if (!token) return null;
  try {
    const p = JSON.parse(atob(token)) as TokenPayload;
    if (typeof p.exp !== "number" || p.exp < Date.now()) return null;
    if (!p.sub || !p.email || !p.role) return null;
    return p;
  } catch {
    return null;
  }
}

export function payloadToAuthUser(p: TokenPayload): import("@/types/eduflow").AuthUser {
  return {
    id: p.sub,
    email: p.email,
    name: p.name,
    role: p.role,
    studentProfileId: p.studentProfileId,
  };
}
