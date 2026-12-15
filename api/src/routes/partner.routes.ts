import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, type AuthRequest } from "../auth";
import { fail, ok, zodFail } from "../http";

export const partnerRoutes = Router();
partnerRoutes.use(requireAuth("PARTNER"));

const jobSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.string().min(2),
  location: z.string().min(2),
  isRemote: z.boolean().optional().default(false),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(), 
  timeZone: z.string().optional().default("WITA"),
  quota: z.number().int().positive().default(1),
  payAmount: z.number().int().nonnegative().optional(),
  payType: z.enum(["HOURLY", "DAILY", "FIXED"]).default("FIXED"),
  requirements: z.string().optional(),
});

// POST /api/partner/jobs
partnerRoutes.post("/jobs", async (req: AuthRequest, res) => {
  const parsed = jobSchema.safeParse(req.body);
  if (!parsed.success) return zodFail(res, parsed.error);

  const partnerId = req.user!.id;
  const partner = await prisma.user.findUnique({ where: { id: partnerId } });
  
  //if (!partner?.isVerified) {
  //  return fail(res, 403, "PARTNER_NOT_VERIFIED", "Akun mitra belum diverifikasi admin");
  //\}

  const job = await prisma.job.create({
    data: {
      ...parsed.data,
      status: "PENDING_REVIEW",
      partnerId,
    }
  });

  return ok(res, job, 201);
});

// GET /api/partner/jobs
partnerRoutes.get("/jobs", async (req: AuthRequest, res) => {
  const items = await prisma.job.findMany({
    where: { partnerId: req.user!.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { applications: true } }
    }
  });

  // Format ulang untuk menyertakan applicationCount
  const formattedItems = items.map(j => ({
    ...j,
    applicationCount: j._count.applications
  }));

  return ok(res, { items: formattedItems, total: formattedItems.length });
});

// GET /api/partner/jobs/:id/applications
partnerRoutes.get("/jobs/:id/applications", async (req: AuthRequest, res) => {
  const job = await prisma.job.findUnique({ where: { id: req.params.id } });
  
  if (!job || job.partnerId !== req.user!.id) {
    return fail(res, 404, "NOT_FOUND", "Lowongan tidak ditemukan");
  }

  const items = await prisma.application.findMany({
    where: { jobId: job.id },
    orderBy: { createdAt: "desc" },
    include: {
      student: {
        select: { id: true, name: true, email: true, phone: true, campus: true }
      }
    }
  });

  return ok(res, { job: { id: job.id, title: job.title }, items, total: items.length });
});

// PATCH /api/partner/applications/:id
partnerRoutes.patch("/applications/:id", async (req: AuthRequest, res) => {
  const parsed = z.object({ status: z.enum(["ACCEPTED", "REJECTED"]) }).safeParse(req.body);
  if (!parsed.success) return zodFail(res, parsed.error);

  const application = await prisma.application.findUnique({
    where: { id: req.params.id },
    include: { job: true }
  });

  if (!application) return fail(res, 404, "NOT_FOUND", "Lamaran tidak ditemukan");
  if (application.job?.partnerId !== req.user!.id) {
    return fail(res, 403, "FORBIDDEN", "Lamaran bukan milik lowongan Anda");
  }
  if (application.status !== "PENDING") {
    return fail(res, 400, "INVALID_STATE", "Lamaran sudah diproses");
  }

  const updated = await prisma.application.update({
    where: { id: application.id },
    data: { status: parsed.data.status }
  });

  return ok(res, updated);
});

// PATCH /api/partner/jobs/:id/close
partnerRoutes.patch("/jobs/:id/close", async (req: AuthRequest, res) => {
  const job = await prisma.job.findUnique({ where: { id: req.params.id } });
  
  if (!job || job.partnerId !== req.user!.id) {
    return fail(res, 404, "NOT_FOUND", "Lowongan tidak ditemukan");
  }
  if (job.status !== "PUBLISHED") {
    return fail(res, 400, "INVALID_STATE", "Hanya lowongan PUBLISHED yang bisa ditutup");
  }

  const updated = await prisma.job.update({
    where: { id: job.id },
    data: { status: "CLOSED" }
  });

  return ok(res, updated);

  // TUTUP LOWONGAN (Tarik dari Publik)
  partnerRoutes.patch("/jobs/:id/close", async (req: AuthRequest, res) => {
    const job = await prisma.job.findUnique({ where: { id: req.params.id } });
    
    if (!job || job.partnerId !== req.user!.id) {
      return fail(res, 404, "NOT_FOUND", "Lowongan tidak ditemukan atau bukan milik Anda");
    }

    if (job.status === "CLOSED") {
      return fail(res, 400, "INVALID_STATE", "Lowongan sudah ditutup sebelumnya");
    }

    const updatedJob = await prisma.job.update({
      where: { id: job.id },
      data: { status: "CLOSED" }
    });

    return ok(res, { message: "Lowongan berhasil ditutup", job: updatedJob });
  });
});