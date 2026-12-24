
import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import { prisma } from "./lib/prisma.js";
import shopRoutes from "./modules/shops/shop.routes.js";
import agentRoutes from "./modules/agents/agent.routes.js";
import printerRoutes from "./modules/printers/printer.routes.js";
import fileRoutes from "./modules/files/file.routes.js";

const app: Express = express();


app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "2mb" }));

// API health
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    application: "XeroxMate API",
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// Database health
app.get("/api/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      database: "PostgreSQL",
      status: "connected",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(503).json({
      success: false,
      database: "PostgreSQL",
      status: "disconnected",
    });
  }
});
app.use("/api/shops", shopRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/printers", printerRoutes);
app.use("/api/files", fileRoutes);
export default app;
