import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const hash = await bcrypt.hash("password123", 10);

  await prisma.user.create({
    data: {
      email: "super@test.com",
      name: "Super Admin",
      passwordHash: hash,
      role: "SUPER_ADMIN",
    },
  });

  const agencyA = await prisma.agency.create({ data: { name: "Agency A" } });
  const agencyB = await prisma.agency.create({ data: { name: "Agency B" } });

  await prisma.user.create({
    data: {
      email: "hub@test.com",
      name: "Hub Manager",
      passwordHash: hash,
      role: "HUB_ADMIN",
    },
  });

  await prisma.user.create({
    data: {
      email: "ac1@test.com",
      name: "AC One",
      passwordHash: hash,
      role: "AC",
      agencyId: agencyA.id,
    },
  });

  await prisma.user.create({
    data: {
      email: "ac2@test.com",
      name: "AC Two",
      passwordHash: hash,
      role: "AC",
      agencyId: agencyB.id,
    },
  });

  for (let i = 1; i <= 5; i++) {
    await prisma.rider.create({
      data: {
        riderCode: `R${String(i).padStart(3, "0")}`,
        name: `Rider ${i}`,
        contact: `091700000${i}`,
        type: i % 2 === 0 ? "THREE_WHEEL" : "TWO_WHEEL",
        agencyId: agencyA.id,
      },
    });
  }

  for (let i = 6; i <= 10; i++) {
    await prisma.rider.create({
      data: {
        riderCode: `R${String(i).padStart(3, "0")}`,
        name: `Rider ${i}`,
        contact: `091700000${i}`,
        type: i % 2 === 0 ? "THREE_WHEEL" : "TWO_WHEEL",
        agencyId: agencyB.id,
      },
    });
  }

  console.log("Seed data created!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });