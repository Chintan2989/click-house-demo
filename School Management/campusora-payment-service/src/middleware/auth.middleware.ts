import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    schools: string[];
    children?: string[];
  };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  let token: string | undefined;

  if (req.headers['x-internal-secret'] === env.internalSecret) {
    next();
    return;
  }

  if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(';').map(c => c.trim());
    const accessTokenCookie = cookies.find(c => c.startsWith('accessToken='));
    if (accessTokenCookie) {
      // Use substring instead of split to handle '=' chars inside JWT
      token = accessTokenCookie.substring('accessToken='.length);
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'No token provided' });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as any;
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Not authorized — invalid or expired token' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: `User role ${req.user?.role} is not authorized to access this route` });
      return;
    }
    next();
  };
};
