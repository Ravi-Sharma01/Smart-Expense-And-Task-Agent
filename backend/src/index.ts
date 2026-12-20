import express from "express";
import apiRouter from './routes/api.route.js'
import type { Request, Response } from "express";
import { prisma } from "./config/db.config.js";
const app = express();
const PORT  = 3000;

app.use(express.json());

app.use('/api', apiRouter);

app.listen(3000, () => {
  console.log("Server is running port on : 3000");
});
