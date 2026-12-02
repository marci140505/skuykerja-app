import { prisma } from './lib/prisma';
import bcrypt from 'bcryptjs';

export function publicUser(user: any) {
  const { passwordHash, ...rest } = user;
  return rest;
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
}

export async function findUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export async function findJobById(id: string) {
  return prisma.job.findUnique({
    where: { id },
    include: { partner: true }, // Sertakan data Mitra pemilik lowongan
  });
}

export async function seed() {
  // Cek apakah admin sudah ada
  const adminExist = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (adminExist) return;

  console.log("🌱 Memasukkan data awal (seed) ke database...");

  const admin = await prisma.user.create({
    data: {
      email: 'admin@skuykerja.id',
      passwordHash: bcrypt.hashSync('admin12345', 10),
      name: 'Admin SkuyKerja',
      role: 'ADMIN',
      isVerified: true,
    },
  });

  const partner = await prisma.user.create({
    data: {
      email: 'mitra@skuykerja.id',
      passwordHash: bcrypt.hashSync('mitra12345', 10),
      name: 'Rina',
      phone: '081200000001',
      role: 'PARTNER',
      companyName: 'Kopi Senja',
      isVerified: true,
    },
  });

  await prisma.user.create({
    data: {
      email: 'mahasiswa@skuykerja.id',
      passwordHash: bcrypt.hashSync('mahasiswa12345', 10),
      name: 'Maria',
      phone: '081200000002',
      role: 'STUDENT',
      campus: 'Universitas Uyelindo',
      isVerified: true,
    },
  });

  // Buat contoh lowongan
  await prisma.job.create({
    data: {
      title: "Kru Acara Seminar Kampus",
      description: "Membantu registrasi peserta, mengatur konsumsi, dan menjaga meja informasi.",
      category: "Event",
      location: "Kupang",
      payAmount: 150000,
      payType: "FIXED",
      requirements: "Teliti, ramah.",
      status: "PUBLISHED",
      partnerId: partner.id,
    },
  });

  console.log("✅ Seed database selesai. Akun demo siap digunakan.");
}