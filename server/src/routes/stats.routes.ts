import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler";
import {
  rewardStats,
  statsByGame,
  statsByPerson,
  summaryStats,
  timelineStats
} from "../controllers/stats.controller";

export const statsRouter = Router();

statsRouter.get(
  "/summary",
  asyncHandler(async (req, res) => {
    res.json(await summaryStats(req.query));
  })
);

statsRouter.get(
  "/by-person",
  asyncHandler(async (req, res) => {
    res.json(await statsByPerson(req.query));
  })
);

statsRouter.get(
  "/by-game",
  asyncHandler(async (req, res) => {
    res.json(await statsByGame(req.query));
  })
);

statsRouter.get(
  "/timeline",
  asyncHandler(async (req, res) => {
    res.json(await timelineStats(req.query));
  })
);

statsRouter.get(
  "/rewards",
  asyncHandler(async (req, res) => {
    res.json(await rewardStats(req.query));
  })
);
