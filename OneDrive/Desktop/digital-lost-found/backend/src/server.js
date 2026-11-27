import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import { connectDb } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { uploadsDir } from "./middleware/upload.js";
import authRoutes from "./routes/auth.js";
import claimRoutes from "./routes/claims.js";
import dashboardRoutes from "./routes/dashboard.js";
import reportRoutes from "./routes/reports.js";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const app = express();
const origin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(uploadsDir));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "digital-lost-found" });
});

app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT) || 5008;

if (!fs.existsSync(path.join(__dirname, "../.env")) && process.env.NODE_ENV !== "test") {
  console.warn("No backend/.env file found. Copy backend/.env.example to backend/.env");
}
console.log(
  "MongoDB URI loaded:",
  Boolean(process.env.MONGO_URI),
  "Atlas URI:",
  process.env.MONGO_URI?.startsWith("mongodb+srv://")
);
connectDb(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/digital-lost-found")
  .then(() => {
    app.listen(port, () => {
      console.log(`API listening on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });

export default app;
