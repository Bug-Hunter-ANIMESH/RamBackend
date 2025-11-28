import { pgTable, serial, text, varchar, timestamp, date, time, integer, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name"),
  dob: varchar("dob", { length: 20 }),
  institution: text("institution"),
  email: varchar("email", { length: 255 }),
  username: varchar("username", { length: 50 }),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow()
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  date: date("date").notNull(),
  startTime: varchar("start_time", { length: 20 }),
  endTime: varchar("end_time", { length: 20 }),
  priority: varchar("priority", { length: 20 }).default("medium"), // new
  isCompleted: boolean("is_completed").default(false),           // completed
  createdAt: timestamp("created_at").defaultNow(),
  sortOrder: integer("sortOrder").default(0)
});

