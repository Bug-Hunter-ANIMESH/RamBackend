import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Fix for ESM paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder
dotenv.config({
  path: path.join(__dirname, "..", ".env"),
});

console.log("Loaded DATABASE_URL:", process.env.DATABASE_URL ? "YES" : "NO");

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

if (!process.env.DATABASE_URL) {
  throw new Error("❌ DATABASE_URL missing. Check .env file location.");
}

const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql);
