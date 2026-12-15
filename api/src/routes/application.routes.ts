import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthRequest } from "../auth";
import { fail, ok, zodFail } from "../http";
import { prisma } from "../lib/prisma";

export const applicationRoutes = Router();

// POST /api/jobs/:id/applications
applicationRoutes.post(
  "/jobs/:id/applications",
  requireAuth("STUDENT"),
  async (req: AuthRequest, res) => {
    const parsed = z
      .object({ message: z.string().max(500).optional() })
      .safeParse(req.body ?? {});
    if (!parsed.success) return zodFail(res, parsed.error);

    const jobId = req.params.id;
    const studentId = req.user!.id;

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        partner: true,
        _count: { select: { applications: true } },
      },
    });

    if (!job || job.status !== "PUBLISHED" || !job.partner?.isActive) {
      return fail(
        res,
        404,
        "NOT_FOUND",
        "Lowongan tidak ditemukan atau sudah ditutup",
      );
    }

    // CEK: Jika sudah ada 1 pelamar atau lebih, tolak lamaran baru
    if (job._count.applications > 0) {
      return fail(
        res,
        400,
        "JOB_TAKEN",
        "Maaf, lowongan ini sudah ada pelamarnya.",
      );
    }

    const duplicate = await prisma.application.findUnique({
      where: { jobId_studentId: { jobId, studentId } },
    });

    if (duplicate) {
      return fail(
        res,
        409,
        "ALREADY_APPLIED",
        "Anda sudah melamar lowongan ini",
      );
    }

    const application = await prisma.application.create({
      data: {
        jobId,
        studentId,
        message: parsed.data.message,
        status: "PENDING",
      },
      include: { job: true },
    });

    return ok(res, application, 201);
  },
);

// GET /api/me/applications
applicationRoutes.get(
  "/me/applications",
  requireAuth("STUDENT"),
  async (req: AuthRequest, res) => {
    const items = await prisma.application.findMany({
      where: { studentId: req.user!.id },
      orderBy: { createdAt: "desc" },
      include: {
        job: {
          select: {
            id: true,
            title: true,
            category: true,
            location: true,
            payAmount: true,
            payType: true,
            status: true,
          },
        },
      },
    });

    return ok(res, { items, total: items.length });
  },
);

// PATCH /api/me/applications/:id/withdraw
applicationRoutes.patch(
  "/me/applications/:id/withdraw",
  requireAuth("STUDENT"),
  async (req: AuthRequest, res) => {
    const application = await prisma.application.findUnique({
      where: { id: req.params.id },
    });

    if (!application || application.studentId !== req.user!.id) {
      return fail(res, 404, "NOT_FOUND", "Lamaran tidak ditemukan");
    }
    if (application.status !== "PENDING") {
      return fail(
        res,
        400,
        "INVALID_STATE",
        "Hanya lamaran PENDING yang bisa dibatalkan",
      );
    }

    const updated = await prisma.application.update({
      where: { id: application.id },
      data: { status: "WITHDRAWN" },
    });

    return ok(res, updated);
  },
);
