import express from "express";
import type { Request, Response } from "express";
import { prisma } from "./config/db.config.js";
const app = express();

app.post("/user", async (req: Request, res: Response) => {
  const user = await prisma.user.create({
    data: {
      email: `dummy-user123@example.com`,
      name: "Dummy User",
    },
  });
  return res.status(201).json({
    message:'user creted succesfully',
    user
  })
});

app.get("/users", async(req: Request, res: Response) => {
  const users = await prisma.user.findMany()
  return res.status(200).json(users)
});

app.listen(3000, () => {
  console.log("Server is running port on : 3000");
});
