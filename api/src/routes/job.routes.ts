import { Router } from "express";
import { prisma } from "../lib/prisma";
import { fail, ok } from "../http";

export const jobRoutes = Router();

jobRoutes.get("/", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const q = String(req.query.q ?? "").trim();
  const category = req.query.category ? String(req.query.category) : undefined;
  const location = req.query.location ? String(req.query.location) : undefined;

  const skip = (page - 1) * limit;

  // PERBAIKAN: Tambahkan partner: { isActive: true }
  const where: any = { 
    status: "PUBLISHED",
    partner: { isActive: true } // <-- Pastikan Mitra-nya aktif
  };
  
  if (category) where.category = { equals: category, mode: 'insensitive' };
  if (location) where.location = { equals: location, mode: 'insensitive' };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } }
    ];
  }

  const items = await prisma.job.findMany({
    where,
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
    include: { 
      partner: true,
      _count: { select: { applications: true } }
    }
  });

  const total = await prisma.job.count({ where });

  const formattedItems = items.map((j) => ({
    ...j,
    partnerName: j.partner?.companyName ?? j.partner?.name ?? "Mitra",
    applicationCount: j._count.applications,
  }));

  return ok(res, { items: formattedItems, total, page, limit });
});

jobRoutes.get("/:id", async (req, res) => {
  const job = await prisma.job.findUnique({
    where: { id: req.params.id },
    include: { 
      partner: true,
      _count: { select: { applications: true } }
    }
  });

  // PERBAIKAN: Cek status PUBLISHED dan cek isActive dari partner
  if (!job || job.status !== "PUBLISHED" || !job.partner?.isActive) {
    return fail(res, 404, "NOT_FOUND", "Lowongan tidak ditemukan atau sudah ditutup");
  }

  return ok(res, {
    ...job,
    partnerName: job.partner?.companyName ?? job.partner?.name ?? "Mitra",
    applicationCount: job._count.applications,
  });
});