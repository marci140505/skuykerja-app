import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import type { Role } from "./types";
import { fail } from "./http";

const SECRET = process.env.JWT_SECRET ?? "dev-secret-change-me";

export type AuthRequest = Request & {
  user?: { id: string; role: Role };
};

export function signToken(payload: { id: string; role: Role }) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function requireAuth(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return fail(res, 401, "UNAUTHORIZED", "Token tidak ditemukan");
    }

    try {
      const payload = jwt.verify(header.slice(7), SECRET) as { id: string; role: Role };
      if (roles.length > 0 && !roles.includes(payload.role)) {
        return fail(res, 403, "FORBIDDEN", "Akses ditolak");
      }
      req.user = payload;
      next();
    } catch {
      return fail(res, 401, "INVALID_TOKEN", "Token tidak valid");
    }
  };
}