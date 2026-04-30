import { Router } from "express";
import { asyncHandler } from "../lib/asyncHandler";
import { HttpError } from "../lib/errors";
import { requireApiKey } from "../middleware/requireApiKey";
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  updateTransaction
} from "../controllers/transactions.controller";

export const transactionsRouter = Router();

function parseId(value: unknown) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Invalid id.");
  return id;
}

transactionsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(await getTransactions(req.query));
  })
);

transactionsRouter.post(
  "/",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.status(201).json(await createTransaction(req.body));
  })
);

transactionsRouter.patch(
  "/:id",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.json(await updateTransaction(parseId(req.params.id), req.body));
  })
);

transactionsRouter.delete(
  "/:id",
  requireApiKey,
  asyncHandler(async (req, res) => {
    res.json(await deleteTransaction(parseId(req.params.id)));
  })
);
