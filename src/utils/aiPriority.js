import OpenAI from "openai";
import { db } from "../db.js";
import { tasks } from "../schema.js";
import { eq } from "drizzle-orm";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Local fallback weight for priority
function weight(priority) {
  return priority === "high" ? 3 : priority === "medium" ? 2 : 1;
}

// Bullet-proof AI sorting
export async function prioritizeTasksWithAI(taskList) {
  if (!taskList || taskList.length <= 1) return taskList;

  try {
    const prompt = `
You are a productivity assistant.
Rules:
1️⃣ Sort tasks by priority: High > Medium > Low
2️⃣ If same priority, Meetings > Deadlines > Other tasks
3️⃣ If same type and priority, shorter duration tasks first
4️⃣ ALWAYS return ONLY valid JSON array, no explanations, no backticks, no extra text.

Tasks:
${JSON.stringify(taskList)}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a productivity AI. RETURN ONLY a valid JSON array. NO explanations, NO extra text."
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.1,
    });

    // Clean up AI response
    let content = response.choices[0].message.content.trim();
    content = content.replace(/```json|```/g, ""); // remove code fences if any

    let reordered;
    try {
      reordered = JSON.parse(content);
    } catch (e) {
      console.warn("FALLBACK SORTING: AI returned bad JSON, using local sort");
      reordered = [...taskList].sort((a, b) => weight(b.priority) - weight(a.priority));
    }

    // Update DB sortOrder safely
    for (let i = 0; i < reordered.length; i++) {
      if (!reordered[i]?.id) continue; // skip invalid tasks
      await db.update(tasks).set({ sortOrder: i }).where(eq(tasks.id, reordered[i].id));
    }

    return reordered;
  } catch (err) {
    console.error("AI Priority Error:", err);
    // Fallback local sort
    return [...taskList].sort((a, b) => weight(b.priority) - weight(a.priority));
  }
}
