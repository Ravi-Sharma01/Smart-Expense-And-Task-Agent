import { tool } from "ai";
import z, { success } from "zod";
import { prisma } from "../config/db.config.js";
import { tr } from "zod/locales";
import { count } from "node:console";

export const getAgentTools = (userId: string) => {
  return {
    createExpense: tool({
      description: "Save a new expense when the user mentions spending money.",
      inputSchema: z.object({
        amount: z.number().positive().describe("Amount spent in numbers"),
        category: z
          .enum(["Food", "Travel", "Bills", "Shopping", "Others"])
          .describe("best matching category for the expense"),
        description: z
          .string()
          .describe("short description of what was bought"),
      }),
      execute: async ({ amount, category, description }) => {
        const expense = await prisma.expense.create({
          data: { userId, amount, category, description },
        });
        return { success: true, expense };
      },
    }),
    createTask: tool({
      description:
        "save a new task when user metions about schedule , reinder or to-do .",
      inputSchema: z.object({
        title: z.string().describe("clear title of the task reminder"),
        dueDate: z
          .string()
          .optional()
          .describe(
            "ISO 8601 date string if user mentions a date/time, else omit",
          ),
      }),

      execute: async ({ title, dueDate }) => {
        const task = await prisma.task.create({
          data: { userId, title, dueDate: dueDate ? new Date(dueDate) : null },
        });
        return { success: true, task };
      },
    }),

    completeTask: tool({
      description:
        "Mark an existing pending task as completed when user says they finished it.",
      inputSchema: z.object({
        taskKeyword: z
          .string()
          .describe("Keyword from the task title to find and complete it"),
      }),
      execute: async ({ taskKeyword }) => {
        const task = await prisma.task.findFirst({
          where: {
            userId,
            status: "PENDING",
            title: { contains: taskKeyword, mode: "insensitive" },
          },
        });
        if (!task) {
          return {
            success: false,
            message: `No pending task found matching "${taskKeyword}"`,
          };
        }
        const update = await prisma.task.update({
          where: { id: task.id },
          data: { status: "COMPLETED" },
        });
        return { success: true, task: update };
      },
    }),

    getSummary: tool({
      description:
        "Fetch user's expenses and pending tasks to answer questions about spending or to-dos.",
      inputSchema: z.object({
        category: z
          .enum(["All", "Food", "Travel", "Bills", "Shopping", "Other"])
          .default("All")
          .describe("Filter expenses by category, or 'All' for everything"),
      }),
      execute:async({category})=>{
        const expenses = await prisma.expense.findMany({
            where:{
                userId,
                ...(category  !== "All" ?{category} : {}),
            },
            orderBy:{date:"desc"},
            take:15,
        })

        const tasks = await prisma.task.findMany({
            where:{userId, status:"PENDING"},
            orderBy:{createdAt:"desc"},
        })
       const totalSpent = expenses.reduce((sum, item)=>sum + item.amount, 0);
       return {totalSpent, count:expenses.length, expenses, pendingTasks:tasks}
      }
    }),
  };
};
