import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler";
import { HttpError } from "../lib/errors";
import { requireApiKey } from "../middleware/requireApiKey";
import { createGame, deleteGame, getGames, updateGame } from "../controllers/games.controller";

export const gamesRouter = Router();

function parseId(value: unknown) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Invalid id.");
  return id;
}

gamesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(await getGames());
  })
);

gamesRouter.post(
  "/",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.status(201).json(await createGame(req.body));
  })
);

gamesRouter.patch(
  "/:id",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.json(await updateGame(parseId(req.params.id), req.body));
  })
);

gamesRouter.delete(
  "/:id",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.json(await deleteGame(parseId(req.params.id)));
  })
);
