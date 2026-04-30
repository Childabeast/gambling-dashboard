import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/errors";
import { personInputSchema, personUpdateSchema } from "../lib/validation";

export async function getPeople() {
  return prisma.person.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { transactions: true }
      }
    }
  });
}

export async function createPerson(input: unknown) {
  const data = personInputSchema.parse(input);
  return prisma.person.create({ data });
}

export async function updatePerson(id: number, input: unknown) {
  const existing = await prisma.person.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "Person not found.");

  const data = personUpdateSchema.parse(input);
  return prisma.person.update({ where: { id }, data });
}

export async function deletePerson(id: number) {
  const existing = await prisma.person.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "Person not found.");

  const transactionCount = await prisma.transaction.count({ where: { personId: id } });
  if (transactionCount > 0) {
    throw new HttpError(400, "Cannot delete a person with existing transactions.");
  }

  return prisma.person.delete({ where: { id } });
}
