import "dotenv/config";
import express from "express";
import cors from "cors";
import { gamesRouter } from "./routes/games.routes";
import { healthRouter } from "./routes/health.routes";
import { peopleRouter } from "./routes/people.routes";
import { quickEntryRouter } from "./routes/quickEntry.routes";
import { statsRouter } from "./routes/stats.routes";
import { transactionsRouter } from "./routes/transactions.routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

export const app = express();

const allowedOrigins = process.env.CLIENT_URL?.split(",").map((origin) => origin.trim()) ?? [
  "http://localhost:5173"
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.use("/api/health", healthRouter);
app.use("/api/people", peopleRouter);
app.use("/api/games", gamesRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/stats", statsRouter);
app.use("/api/quick-entry", quickEntryRouter);

app.use(notFoundHandler);
app.use(errorHandler);
