import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const people = [
  { name: "Chris", avatarEmoji: "🎲", color: "#f2c14e" },
  { name: "Ben", avatarEmoji: "♠️", color: "#35d07f" },
  { name: "Matt", avatarEmoji: "🃏", color: "#8ab4ff" }
];

const games = [
  { name: "Blackjack", category: "Table Games", iconEmoji: "♠️" },
  { name: "Machine Blackjack", category: "Electronic Table Games", iconEmoji: "♠️" },
  { name: "Craps", category: "Table Games", iconEmoji: "🎲" },
  { name: "Machine Craps", category: "Electronic Table Games", iconEmoji: "🎲" },
  { name: "Slots", category: "Slots", iconEmoji: "🎰" },
  { name: "Poker", category: "Cards", iconEmoji: "🃏" },
  { name: "Roulette", category: "Table Games", iconEmoji: "🛞" },
  { name: "Sports Betting", category: "Sportsbook", iconEmoji: "🏈" },
  { name: "Baccarat", category: "Table Games", iconEmoji: "♦️" },
  { name: "Video Poker", category: "Machines", iconEmoji: "🃏" },
  { name: "Keno", category: "Lottery", iconEmoji: "🔢" },
  { name: "Rewards", category: "Comps", iconEmoji: "🍔" },
  { name: "Other", category: "Other", iconEmoji: "💵" }
];

async function main() {
  if (process.env.RESET_SEED === "true") {
    await prisma.$executeRawUnsafe('TRUNCATE TABLE "Transaction", "Person", "Game" RESTART IDENTITY CASCADE;');
  }

  for (const person of people) {
    await prisma.person.upsert({
      where: { name: person.name },
      update: person,
      create: person
    });
  }

  for (const game of games) {
    await prisma.game.upsert({
      where: { name: game.name },
      update: game,
      create: game
    });
  }

  const chris = await prisma.person.findUniqueOrThrow({ where: { name: "Chris" } });
  const ben = await prisma.person.findUniqueOrThrow({ where: { name: "Ben" } });
  const other = await prisma.game.findUniqueOrThrow({ where: { name: "Other" } });
  const blackjack = await prisma.game.findUniqueOrThrow({ where: { name: "Blackjack" } });
  const craps = await prisma.game.findUniqueOrThrow({ where: { name: "Craps" } });
  const machineBlackjack = await prisma.game.findUniqueOrThrow({ where: { name: "Machine Blackjack" } });
  const rewards = await prisma.game.findUniqueOrThrow({ where: { name: "Rewards" } });

  const april18At330 = new Date("2026-04-18T15:30:00");
  const april18At335 = new Date("2026-04-18T15:35:00");
  const april18At345 = new Date("2026-04-18T15:45:00");
  const april18At410 = new Date("2026-04-18T16:10:00");
  const april18At415 = new Date("2026-04-18T16:15:00");
  const april18At430 = new Date("2026-04-18T16:30:00");
  const april18At600 = new Date("2026-04-18T18:00:00");
  const april20At1110 = new Date("2026-04-20T23:10:00");
  const april20At1135 = new Date("2026-04-20T23:35:00");
  const april21At1230 = new Date("2026-04-21T00:30:00");
  const april21At100 = new Date("2026-04-21T01:00:00");

  const existingTransactions = await prisma.transaction.count();

  if (existingTransactions === 0) {
    await prisma.transaction.createMany({
      data: [
      {
        personId: chris.id,
        gameId: other.id,
        type: "deposit",
        amount: 50,
        casinoOrLocation: "Casino ATM",
        note: "Withdrew cash to start bankroll; tracked as a deposit/buy-in.",
        occurredAt: april18At330
      },
      {
        personId: chris.id,
        gameId: craps.id,
        type: "win",
        amount: 80,
        casinoOrLocation: "Casino",
        note: "Won on craps.",
        occurredAt: april18At335
      },
      {
        personId: chris.id,
        gameId: craps.id,
        type: "loss",
        amount: 120,
        casinoOrLocation: "Casino",
        note: "Lost on craps.",
        occurredAt: april18At415
      },
      {
        personId: chris.id,
        gameId: machineBlackjack.id,
        type: "win",
        amount: 100,
        casinoOrLocation: "Casino",
        note: "Won on machine blackjack, ending gambling session at $110 before rewards.",
        occurredAt: april18At430
      },
      {
        personId: chris.id,
        gameId: rewards.id,
        type: "reward",
        amount: 40,
        rewardType: "food",
        casinoOrLocation: "Casino Restaurant",
        note: "Redeemed rewards on food.",
        occurredAt: april18At600
      },
      {
        personId: ben.id,
        gameId: other.id,
        type: "deposit",
        amount: 100,
        casinoOrLocation: "Casino ATM",
        note: "Withdrew cash to start bankroll; tracked as a deposit/buy-in.",
        occurredAt: april18At330
      },
      {
        personId: ben.id,
        gameId: machineBlackjack.id,
        type: "loss",
        amount: 80,
        casinoOrLocation: "Casino",
        note: "Lost on machine blackjack.",
        occurredAt: april18At345
      },
      {
        personId: ben.id,
        gameId: machineBlackjack.id,
        type: "win",
        amount: 81,
        casinoOrLocation: "Casino",
        note: "Won on machine blackjack, ending gambling session at $101.",
        occurredAt: april18At410
      },
      {
        personId: chris.id,
        gameId: machineBlackjack.id,
        type: "loss",
        amount: 50,
        casinoOrLocation: "Casino",
        note: "Used $120 from bankroll on machine blackjack and lost $50.",
        occurredAt: april20At1110
      },
      {
        personId: chris.id,
        gameId: blackjack.id,
        type: "win",
        amount: 205,
        casinoOrLocation: "Casino",
        note: "Won at table blackjack after machine blackjack, ending the night with $275.",
        occurredAt: april20At1135
      },
      {
        personId: ben.id,
        gameId: machineBlackjack.id,
        type: "loss",
        amount: 50,
        casinoOrLocation: "Casino",
        note: "Used $100 from bankroll on machine blackjack and lost $50.",
        occurredAt: april20At1110
      },
      {
        personId: ben.id,
        gameId: blackjack.id,
        type: "win",
        amount: 200,
        casinoOrLocation: "Casino",
        note: "Won at table blackjack after machine blackjack, ending the night with $250.",
        occurredAt: april20At1135
      },
      {
        personId: ben.id,
        gameId: rewards.id,
        type: "reward",
        amount: 15,
        rewardType: "drink",
        casinoOrLocation: "Casino Bar",
        note: "Redeemed rewards on drinks at a bar.",
        occurredAt: april21At1230
      },
      {
        personId: chris.id,
        gameId: rewards.id,
        type: "reward",
        amount: 20,
        rewardType: "food",
        casinoOrLocation: "Raising Cane's",
        note: "Redeemed rewards for Cane's chicken.",
        occurredAt: april21At100
      }
      ]
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
