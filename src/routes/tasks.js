import express from "express";
import { db } from "../db.js";
import { tasks } from "../schema.js";
import { eq, and, desc } from "drizzle-orm";
import { verifyToken } from "../middleware/auth.js";
import { prioritizeTasksWithAI } from "../utils/aiPriority.js";

const router = express.Router();

// Add Task
router.post("/", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, date, startTime, endTime, priority } = req.body;

    const [newTask] = await db.insert(tasks).values({
      userId,
      title,
      description,
      date,
      startTime,
      endTime,
      priority: priority || "medium",
      isCompleted: false
    }).returning();

    // Fetch and prioritize tasks for that date
    const dbTasks = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, userId), eq(tasks.date, date)));

    const reordered = await prioritizeTasksWithAI(dbTasks);

    res.status(201).json(reordered);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add task" });
  }
});

// Get prioritized tasks by date
router.get("/by-date/:date", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const requestedDate = req.params.date;

    const result = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, userId), eq(tasks.date, requestedDate)));

    const prioritized = await prioritizeTasksWithAI(result);

    res.json(prioritized);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

// Get all dates containing tasks
router.get("/dates", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await db
      .select({ date: tasks.date })
      .from(tasks)
      .where(eq(tasks.userId, userId));

    const uniqueDates = [...new Set(result.map(r => r.date))];

    res.json(uniqueDates);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

// Complete Task
router.put("/complete/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    await db.update(tasks).set({ isCompleted: true }).where(eq(tasks.id, id));
    res.json({ message: "Marked as completed" });
  } catch {
    res.status(500).json({ error: "Update failed" });
  }
});

// Delete Task
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    await db.delete(tasks).where(eq(tasks.id, id));
    res.json({ message: "Task deleted" });
  } catch {
    res.status(500).json({ error: "Delete failed" });
  }
});

export default router;
