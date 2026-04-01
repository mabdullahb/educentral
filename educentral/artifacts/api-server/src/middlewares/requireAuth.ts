import { Request, Response, NextFunction } from "express";

export interface AuthRequest extends Request {
  schoolSlug: string;
  userId: number;
  role: string;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  const sessionUser = (req.session as any)?.user;

  if (sessionUser?.schoolSlug) {
    (req as AuthRequest).schoolSlug = sessionUser.schoolSlug;
    (req as AuthRequest).userId = sessionUser.id || 1;
    (req as AuthRequest).role = sessionUser.role || "admin";
    return next();
  }

  if (auth && auth.startsWith("Bearer ")) {
    try {
      const payload = JSON.parse(Buffer.from(auth.slice(7), "base64").toString());
      (req as AuthRequest).schoolSlug = payload.schoolSlug || "sunrise-academy";
      (req as AuthRequest).userId = payload.id || 1;
      (req as AuthRequest).role = payload.role || "admin";
      return next();
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }
  }

  return res.status(401).json({ error: "Not authenticated" });
}
