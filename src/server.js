import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config({ path: new URL('../.env', import.meta.url).pathname }); // already loaded in db.js, but safe
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.js";
import tasksRoutes from "./routes/tasks.js";
import { startCleanupJob } from "./cron.js";

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "*", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);
app.use("/tasks", tasksRoutes);

// start scheduled cleanup (default 10 days)
startCleanupJob(10);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
