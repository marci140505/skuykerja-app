import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireAuth, signToken, type AuthRequest } from "../auth";
import { fail, ok, zodFail } from "../http";
import { prisma } from "../lib/prisma";
import { findUserByEmail, findUserById, publicUser } from "../store"; // Tambahkan import ini

export const authRoutes = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
  phone: z.string().optional(),
  role: z.enum(["STUDENT", "PARTNER"]),
  campus: z.string().optional(),
  companyName: z.string().optional(),
  nik: z.string().optional(),
  ktpPhoto: z.string().optional(),
});

// 1. REGISTER
authRoutes.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return zodFail(res, parsed.error);

  const input = parsed.data; // Definisikan input

  const existingUser = await findUserByEmail(input.email);
  if (existingUser) {
    return fail(res, 409, "EMAIL_TAKEN", "Email sudah terdaftar");
  }

  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      passwordHash: await bcrypt.hash(input.password, 10),
      name: input.name,
      phone: input.phone,
      role: input.role,
      campus: input.campus,
      companyName: input.companyName,
      nik: input.nik,
      ktpPhoto: input.ktpPhoto,
      isVerified: true,
    }
  });
  
  const token = signToken({ id: user.id, role: user.role });
  return ok(res, { token, user: publicUser(user) }, 201);
});

// 2. LOGIN
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRoutes.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return zodFail(res, parsed.error);

  // Tambahkan await
  const user = await findUserByEmail(parsed.data.email);
  if (!user) return fail(res, 401, "INVALID_CREDENTIALS", "Email atau password salah");


  // CEK APAKAH AKUN DINONAKTIFKAN
   if (!user.isActive) {
    return fail(res, 403, "ACCOUNT_DISABLED", "Akun Anda telah dinonaktifkan oleh Admin.");
  }

  const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!match) return fail(res, 401, "INVALID_CREDENTIALS", "Email atau password salah");

  const token = signToken({ id: user.id, role: user.role });
  return ok(res, { token, user: publicUser(user) });
});

// 3. GET ME
authRoutes.get("/me", requireAuth(), async (req: AuthRequest, res) => {
  // Tambahkan await dan async
  const user = await findUserById(req.user!.id);
  if (!user) return fail(res, 404, "NOT_FOUND", "User tidak ditemukan");
  return ok(res, publicUser(user));
});

// 4. GET ALL USERS (Khusus Admin)
authRoutes.get("/users", requireAuth("ADMIN"), async (_req, res) => {
  // Ganti db.users menjadi prisma.user.findMany
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' }
  });
  
  // Hapus passwordHash sebelum dikirim ke frontend
  const items = users.map(publicUser);
  return ok(res, { items, total: items.length });
});

// 5. UPDATE PROFILE
const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  campus: z.string().optional(),
  companyName: z.string().optional(),
});

authRoutes.patch("/me", requireAuth(), async (req: AuthRequest, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) return zodFail(res, parsed.error);

  const user = await findUserById(req.user!.id);
  if (!user) return fail(res, 404, "NOT_FOUND", "User tidak ditemukan");

  const input = parsed.data;
  
  // Gunakan prisma.user.update
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: input.name,
      phone: input.phone,
      campus: input.campus,
      companyName: input.companyName,
    }
  });

  return ok(res, publicUser(updatedUser));
});