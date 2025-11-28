import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db.js";
import { users } from "../schema.js";
import { eq } from "drizzle-orm";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, dob, institution, email, username, password } = req.body;
    if (!email || !username || !password) return res.status(400).json({ error: "Missing fields" });

    const byEmail = await db.select().from(users).where(eq(users.email, email));
    if (byEmail.length) return res.status(400).json({ error: "Email already registered" });

    const byUsername = await db.select().from(users).where(eq(users.username, username));
    if (byUsername.length) return res.status(400).json({ error: "Username taken" });

    const hashed = await bcrypt.hash(password, 10);

    const [created] = await db.insert(users).values({
      name, dob, institution, email, username, password: hashed
    }).returning();

    res.json({ user: { id: created.id, email: created.email, username: created.username } });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const found = await db.select().from(users).where(eq(users.username, username));
    if (!found.length) return res.status(400).json({ error: "User not found" });

    const user = found[0];
    if (!user.password) return res.status(400).json({ error: "No password set for this account" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "2h" });
    res.json({ token });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

export default router;
