import { z } from "zod";
import { REWARD_TYPES, TRANSACTION_TYPES } from "./money";

const amountSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() !== "" ? Number(value) : value),
  z
    .number({
      invalid_type_error: "Amount must be a number.",
      required_error: "Amount is required."
    })
    .finite("Amount must be a number.")
);

const optionalDateSchema = z.preprocess((value) => {
  if (value == null || value === "") return undefined;
  return new Date(String(value));
}, z.date().refine((date) => !Number.isNaN(date.getTime()), "occurredAt must be a valid date.").optional());

export const transactionTypeSchema = z.enum(TRANSACTION_TYPES, {
  errorMap: () => ({ message: "Invalid transaction type." })
});

export const rewardTypeSchema = z.enum(REWARD_TYPES, {
  errorMap: () => ({ message: "Invalid reward type." })
});

const transactionObjectSchema = z.object({
  personId: z.coerce.number().int().positive("Person is required."),
  gameId: z.coerce.number().int().positive("Game is required."),
  type: transactionTypeSchema,
  amount: amountSchema,
  occurredAt: optionalDateSchema,
  note: z.string().trim().optional().nullable(),
  casinoOrLocation: z.string().trim().optional().nullable(),
  rewardType: rewardTypeSchema.optional().nullable()
});

export const transactionInputSchema = transactionObjectSchema
  .superRefine((value, ctx) => {
    if (value.type !== "adjustment" && value.amount <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Amount must be greater than 0.",
        path: ["amount"]
      });
    }
  });

export const transactionUpdateSchema = transactionObjectSchema.partial();

export const quickEntrySchema = z
  .object({
    apiKey: z.string().optional(),
    person: z.string().trim().min(1, "Person is required."),
    game: z.string().trim().min(1, "Game is required."),
    type: transactionTypeSchema,
    amount: amountSchema,
    location: z.string().trim().optional().nullable(),
    casinoOrLocation: z.string().trim().optional().nullable(),
    note: z.string().trim().optional().nullable(),
    rewardType: rewardTypeSchema.optional().nullable(),
    occurredAt: optionalDateSchema
  })
  .superRefine((value, ctx) => {
    if (value.type !== "adjustment" && value.amount <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Amount must be greater than 0.",
        path: ["amount"]
      });
    }
  });

export const personInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  nickname: z.string().trim().optional().nullable(),
  avatarEmoji: z.string().trim().optional().nullable(),
  color: z.string().trim().optional().nullable()
});

export const personUpdateSchema = personInputSchema.partial();

export const gameInputSchema = z.object({
  name: z.string().trim().min(1, "Game name is required."),
  category: z.string().trim().optional().nullable(),
  iconEmoji: z.string().trim().optional().nullable()
});

export const gameUpdateSchema = gameInputSchema.partial();

export const transactionQuerySchema = z.object({
  personId: z.coerce.number().int().positive().optional(),
  gameId: z.coerce.number().int().positive().optional(),
  type: transactionTypeSchema.optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  sortBy: z.enum(["occurredAt", "createdAt", "amount", "type", "person", "game"]).optional(),
  sortOrder: z.enum(["asc", "desc"]).optional()
});

export const statsQuerySchema = z.object({
  personId: z.coerce.number().int().positive().optional(),
  gameId: z.coerce.number().int().positive().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional()
});
