import { generateText, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { getAgentTools } from "../tools/agentTools.js";
import { input } from "zod";

export async function runExpenseTaskAgent(userId: string, userMessage: string) {
  const currdate = new Date().toISOString();

  const { text, steps } = await generateText({
    model: openai("gpt-4o-mini"),
    system: `you are a smart personal finance and task assisatnt for an inian user (currency is INR).
        current date and time (ISO) : ${currdate} .
        
        Rules:
        - Users speak in English or Hinglish. Understand both naturally.
        - Use relative time (like "kal", "tomorrow", "shaam 5 baje") based on the current date/time above to calculate exact ISO dueDate.
        - If a message contains multiple actions (e.g., an expense AND a task), call multiple tools in parallel.
        - Never make up expense numbers or tasks; always use the tools to read/write the database.
        - Keep your final reply concise, helpful, and formatted cleanly.`,
        prompt: userMessage,
        tools: getAgentTools(userId),
        stopWhen: stepCountIs(5),
  });

  const toolUsed = steps.flatMap((step) =>
  step.toolCalls.map((call) => ({
    toolName: call.toolName,
    input: call.input,
  }))
);

  return {
    reply:text,
    toolUsed
  }
}
