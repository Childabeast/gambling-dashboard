import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/errors";
import { gameInputSchema, gameUpdateSchema } from "../lib/validation";

export async function getGames() {
  return prisma.game.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { transactions: true }
      }
    }
  });
}

export async function createGame(input: unknown) {
  const data = gameInputSchema.parse(input);
  return prisma.game.create({ data });
}

export async function updateGame(id: number, input: unknown) {
  const existing = await prisma.game.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "Game not found.");

  const data = gameUpdateSchema.parse(input);
  return prisma.game.update({ where: { id }, data });
}

export async function deleteGame(id: number) {
  const existing = await prisma.game.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "Game not found.");

  const transactionCount = await prisma.transaction.count({ where: { gameId: id } });
  if (transactionCount > 0) {
    throw new HttpError(400, "Cannot delete a game with existing transactions.");
  }

  return prisma.game.delete({ where: { id } });
}
