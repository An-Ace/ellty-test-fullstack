import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export interface AuthUser {
  id: number;
  username: string;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}

function getSecret(): string {
  return process.env.JWT_SECRET || 'dev-secret-change-me';
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, username: user.username }, getSecret(), {
    expiresIn: '7d',
  });
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const payload = jwt.verify(token, getSecret()) as jwt.JwtPayload;
    if (typeof payload.sub !== 'number' && typeof payload.sub !== 'string') return null;
    return {
      id: Number(payload.sub),
      username: String(payload.username),
    };
  } catch {
    return null;
  }
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7);
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }
  req.user = user;
  next();
}
