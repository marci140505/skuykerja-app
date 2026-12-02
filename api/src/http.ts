import type { Response } from "express";
import type { ZodError } from "zod";

export function ok(res: Response, data: unknown, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function fail(res: Response, status: number, code: string, message: string, details?: unknown) {
  return res.status(status).json({
    success: false,
    error: { code, message, ...(details ? { details } : {}) },
  });
}

export function zodFail(res: Response, err: ZodError) {
  return fail(res, 400, "VALIDATION_ERROR", "Data tidak valid", err.issues);
}