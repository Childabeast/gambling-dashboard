import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler";
import { HttpError } from "../lib/errors";
import { requireApiKey } from "../middleware/requireApiKey";
import { createPerson, deletePerson, getPeople, updatePerson } from "../controllers/people.controller";

export const peopleRouter = Router();

function parseId(value: unknown) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Invalid id.");
  return id;
}

peopleRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(await getPeople());
  })
);

peopleRouter.post(
  "/",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.status(201).json(await createPerson(req.body));
  })
);

peopleRouter.patch(
  "/:id",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.json(await updatePerson(parseId(req.params.id), req.body));
  })
);

peopleRouter.delete(
  "/:id",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.json(await deletePerson(parseId(req.params.id)));
  })
);
