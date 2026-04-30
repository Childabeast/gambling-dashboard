import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler";
import { quickEntry } from "../controllers/quickEntry.controller";

export const quickEntryRouter = Router();

quickEntryRouter.post("/", asyncHandler(quickEntry));
