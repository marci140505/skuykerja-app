import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { seed } from "./store";
import { fail } from "./http";
import { authRoutes } from "./routes/auth.routes";
import { jobRoutes } from "./routes/job.routes";
import { applicationRoutes } from "./routes/application.routes";
import { partnerRoutes } from "./routes/partner.routes";
import { adminRoutes } from "./routes/admin.routes";

seed().catch((e) => {
  console.error("Gagal melakukan seed database:", e);
  process.exit(1);
}); 

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGINS?.split(",").map((s) => s.trim()) ?? "*",
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok", mode: "database" } });
});

// Daftarkan Route
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api", applicationRoutes); // Ini akan menangani /api/jobs/:id/applications dan /api/me/applications
app.use("/api/partner", partnerRoutes);
app.use("/api/admin", adminRoutes); 

// Handler 404
app.use((_req, res) => {
  return fail(res, 404, "ROUTE_NOT_FOUND", "Endpoint tidak ditemukan");
});

// Error Handler
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  return fail(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, "0.0.0.0", () => {
  console.log(`🚀 SkuyKerja API berjalan di http://0.0.0.0:${port}`);
});