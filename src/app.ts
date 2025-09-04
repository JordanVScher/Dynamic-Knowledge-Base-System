import "reflect-metadata";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import "./config/container";
import healthRoutes from "./routes/health.routes";
import topicRoutes from "./routes/topic.routes";

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: "*" }));
app.use(morgan("dev"));
app.use(express.json());

// Routes
app.use("/health", healthRoutes);
app.use("/topics", topicRoutes);

export default app;
