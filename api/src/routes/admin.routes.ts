import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../auth";
import { fail, ok, zodFail } from "../http";
import { prisma } from "../lib/prisma";

export const adminRoutes = Router();

adminRoutes.use(requireAuth("ADMIN"));

// 1. GET /api/admin/jobs
adminRoutes.get("/jobs", async (req, res) => {
  const status = req.query.status ? String(req.query.status) : undefined;

  const items = await prisma.job.findMany({
    where: status ? { status: status as any } : {},
    include: {
      partner: true,
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const formattedItems = items.map((j) => ({
    ...j,
    partnerName: j.partner?.companyName ?? j.partner?.name ?? "Mitra",
    applicationCount: j._count.applications,
  }));

  return ok(res, { items: formattedItems, total: formattedItems.length });
});

// 2. PATCH /api/admin/jobs/:id/verify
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
    return fail(
      res,
      400,
      "INVALID_STATE",
      "Lowongan tidak dalam status PENDING_REVIEW",
    );
  }
  if (parsed.data.status === "REJECTED" && !parsed.data.rejectionReason) {
    return fail(
      res,
      400,
      "VALIDATION_ERROR",
      "rejectionReason wajib diisi jika menolak",
    );
  }

  const updatedJob = await prisma.job.update({
    where: { id: jobId },
    data: {
      status: parsed.data.status,
      rejectionReason:
        parsed.data.status === "REJECTED" ? parsed.data.rejectionReason : null,
    },
  });

  return ok(res, updatedJob);
});

// 3. GET /api/admin/users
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
      nik: true,
      isActive: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return ok(res, { items: users, total: users.length });
});

// 4. GET /api/admin/activities
adminRoutes.get("/activities", async (req, res) => {
  const applications = await prisma.application.findMany({
    include: { student: true, job: true },
    orderBy: { createdAt: "desc" },
  });

  const jobs = await prisma.job.findMany({
    include: { partner: true },
    orderBy: { createdAt: "desc" },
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
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );

  return ok(res, { items: allActivities, total: allActivities.length });
}); // <-- KURUNG KURAWAL INI YANG TADI HILANG/MENUTUP TERLALU LAMA

// 5. PATCH /api/admin/users/:id/toggle-status (Aktif/Nonaktif)
adminRoutes.patch("/users/:id/toggle-status", async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) return fail(res, 404, "NOT_FOUND", "Pengguna tidak ditemukan");

  const newStatus = !user.isActive;

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { isActive: newStatus },
  });

  if (user.role === "PARTNER" && newStatus === false) {
    await prisma.job.updateMany({
      where: { partnerId: user.id, status: "PUBLISHED" },
      data: { status: "CLOSED" }
    });
  }

  return ok(res, {
    message: `Akun berhasil di-${updatedUser.isActive ? "aktifkan" : "nonaktifkan"}`,
    user: updatedUser,
  });
});
