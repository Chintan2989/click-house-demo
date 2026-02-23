import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type UserRole = 'superadmin' | 'admin' | 'teacher' | 'student' | 'parent';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email?: string;
    enrollmentNumber?: string;
    role: UserRole;
  };
}

// ─── JWT Authentication ───────────────────────────────────────────────────────

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  let token: string | undefined;

  // Allow internal service calls with secret
  if (req.headers['x-internal-secret'] === env.internalSecret) {
    next();
    return;
  }

  // 1. Try cookie first (primary — frontend sets 'accessToken' via js-cookie)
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
    const decoded = jwt.verify(token, env.jwtSecret) as {
      id: string;
      email?: string;
      enrollmentNumber?: string;
      role: UserRole;
    };
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// ─── Role-Based Authorization ─────────────────────────────────────────────────

/**
 * Middleware factory — restricts access to specified roles.
 * Usage: router.post('/', authenticate, authorize('superadmin', 'admin'), handler)
 */
export const authorize = (...roles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (req.headers['x-internal-secret'] === env.internalSecret) {
      next();
      return;
    }
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
      return;
    }
    next();
  };
};

// ─── School-Scoped Access ─────────────────────────────────────────────────────

/**
 * Verifies the requesting user has access to the school specified in
 * req.params.schoolId, req.body.schoolId, or req.query.schoolId.
 * SuperAdmin bypasses this check.
 */
// export const requireSchoolAccess = (
//   req: AuthRequest,
//   res: Response,
//   next: NextFunction
// ): void => {
//   if (!req.user) {
//     res.status(401).json({ success: false, message: 'Not authenticated' });
//     return;
//   }

//   if (req.user.role === 'superadmin') {
//     next();
//     return;
//   }

//   const schoolId =
//     (req.params['schoolId'] as string | undefined) ??
//     (req.body as Record<string, string>)['schoolId'] ??
//     (req.query['schoolId'] as string | undefined);

//   if (!schoolId) {
//     // No specific school in request — service layer will scope by user's schools
//     next();
//     return;
//   }

//   if (!req.user.schools.includes(schoolId)) {
//     res.status(403).json({
//       success: false,
//       message: 'Access denied. You are not assigned to this school.',
//     });
//     return;
//   }

//   next();
// };
