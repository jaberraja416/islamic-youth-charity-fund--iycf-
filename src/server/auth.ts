import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function verifyPlainPasscode(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export type ServerUserRole = 'admin' | 'pst' | 'member' | 'public';

interface TokenPayload {
  sub: string;
  role: ServerUserRole;
  memberId?: string;
  exp: number;
}

export function signAuthToken(
  subject: string,
  role: ServerUserRole,
  memberId?: string
): string {
  const payload: TokenPayload = {
    sub: subject,
    role,
    ...(memberId ? { memberId } : {}),
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAuthToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (
      (parsed.role !== 'admin' &&
        parsed.role !== 'pst' &&
        parsed.role !== 'member' &&
        parsed.role !== 'public') ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Date.now() ||
      typeof parsed.sub !== 'string'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthUser {
  sub: string;
  role: ServerUserRole;
  memberId?: string;
}

export interface AuthRequest extends Request {
  authUser?: AuthUser;
}

export function extractAuthUser(req: Request): AuthUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = verifyAuthToken(token);
  return verified
    ? { sub: verified.sub, role: verified.role, memberId: verified.memberId }
    : null;
}

export function requireManagementAccess(req: AuthRequest, res: Response, next: NextFunction): void {
  const user = extractAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required (Admin or PST).' });
    return;
  }
  if (user.role !== 'admin' && user.role !== 'pst') {
    res.status(403).json({ error: 'Only Admin or PST office bearers can modify or upload content.' });
    return;
  }
  req.authUser = user;
  next();
}

export function requireMemberAccess(req: AuthRequest, res: Response, next: NextFunction): void {
  const user = extractAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Member sign-in required.' });
    return;
  }
  if (user.role !== 'member' || !user.memberId) {
    res.status(403).json({ error: 'Registered IYCF Member access required.' });
    return;
  }
  req.authUser = user;
  next();
}

export function requireAdminOnly(req: AuthRequest, res: Response, next: NextFunction): void {
  const user = extractAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Only the primary Administrator can perform this action.' });
    return;
  }
  req.authUser = user;
  next();
}

