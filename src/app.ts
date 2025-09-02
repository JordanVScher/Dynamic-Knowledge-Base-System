import express from "express";
import healthRoutes from "./routes/health.routes";

const app = express();

// Middleware (optional for now)
app.use(express.json());

// Routes
app.use("/health", healthRoutes);

export default app;
