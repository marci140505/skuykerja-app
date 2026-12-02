import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma"; // Gunakan Prisma
import { requireAuth } from "../auth";
import { fail, ok, zodFail } from "../http";

export const adminRoutes = Router();

adminRoutes.use(requireAuth("ADMIN"));

// 1. GET /api/admin/jobs (Admin melihat semua lowongan, bisa difilter)
adminRoutes.get("/jobs", async (req, res) => {
  const status = req.query.status ? String(req.query.status) : undefined;
  
  const items = await prisma.job.findMany({
    where: status ? { status: status as any } : {},
    include: {
      partner: true, // Ambil data mitra
      _count: {
        select: { applications: true } // Hitung jumlah pelamar
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Format ulang agar sesuai dengan yang diharapkan Frontend
  const formattedItems = items.map((j) => ({
    ...j,
    partnerName: j.partner?.companyName ?? j.partner?.name ?? "Mitra",
    applicationCount: j._count.applications,
  }));

  return ok(res, { items: formattedItems, total: formattedItems.length });
});

// 2. PATCH /api/admin/jobs/:id/verify (Admin memverifikasi/menolak lowongan)
const verifySchema = z.object({
  status: z.enum(["PUBLISHED", "REJECTED"]),
  rejectionReason: z.string().max(300).optional(),
});

adminRoutes.patch("/jobs/:id/verify", async (req, res) => {
  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) return zodFail(res, parsed.error);

  const jobId = req.params.id;
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  
  if (!job) return fail(res, 404, "NOT_FOUND", "Lowongan tidak ditemukan");
  if (job.status !== "PENDING_REVIEW") {
    return fail(res, 400, "INVALID_STATE", "Lowongan tidak dalam status PENDING_REVIEW");
  }
  if (parsed.data.status === "REJECTED" && !parsed.data.rejectionReason) {
    return fail(res, 400, "VALIDATION_ERROR", "rejectionReason wajib diisi jika menolak");
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: {
      status: parsed.data.status,
      rejectionReason: parsed.data.rejectionReason,
    }
  });

  return ok(res, updatedJob);
});

// 3. GET /api/admin/users (Melihat semua pengguna)
adminRoutes.get("/users", async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      campus: true,
      companyName: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' }
  });
  
  return ok(res, { items: users, total: users.length });
});

// 4. GET /api/admin/activities (Melihat semua aktivitas sistem)
adminRoutes.get("/activities", async (req, res) => {
  // Ambil data lamaran beserta data mahasiswa dan lowongannya
  const applications = await prisma.application.findMany({
    include: { student: true, job: true },
    orderBy: { createdAt: 'desc' }
  });

  // Ambil data pembuatan lowongan beserta data mitra
  const jobs = await prisma.job.findMany({
    include: { partner: true },
    orderBy: { createdAt: 'desc' }
  });

  const applicationsLog = applications.map((a) => ({
    id: a.id,
    type: "APPLICATION",
    text: `${a.student?.name || "Mahasiswa"} melamar lowongan "${a.job?.title || "Dihapus"}"`,
    createdAt: a.createdAt,
    status: a.status,
  }));

  const jobsLog = jobs.map((j) => ({
    id: j.id,
    type: "JOB_CREATED",
    text: `Mitra "${j.partner?.companyName || j.partner?.name}" membuat lowongan "${j.title}"`,
    createdAt: j.createdAt,
    status: j.status,
  }));

  const allActivities = [...applicationsLog, ...jobsLog].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  return ok(res, { items: allActivities, total: allActivities.length });
});