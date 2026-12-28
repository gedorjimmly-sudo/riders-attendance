import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "../src/prisma/contract";
import contractJson from "../src/prisma/contract.json";
import bcrypt from "bcryptjs";

const db = postgres({
  contract: contractFromJson<Contract>(contractJson),
  url: process.env["DATABASE_URL"]!,
});

async function main() {
  const hash = await bcrypt.hash("password123", 10);

  await db.orm.public.User.create({
    email: "super@test.com",
    name: "Super Admin",
    passwordHash: hash,
    role: "SUPER_ADMIN",
  });

  const agencyA = await db.orm.public.Agency.create({ name: "Agency A" });
  const agencyB = await db.orm.public.Agency.create({ name: "Agency B" });

  await db.orm.public.User.create({
    email: "hub@test.com",
    name: "Hub Manager",
    passwordHash: hash,
    role: "HUB_ADMIN",
  });

  await db.orm.public.User.create({
    email: "ac1@test.com",
    name: "AC One",
    passwordHash: hash,
    role: "AC",
    agencyId: agencyA.id,
  });

  await db.orm.public.User.create({
    email: "ac2@test.com",
    name: "AC Two",
    passwordHash: hash,
    role: "AC",
    agencyId: agencyB.id,
  });

  for (let i = 1; i <= 5; i++) {
    await db.orm.public.Rider.create({
      riderCode: `R${String(i).padStart(3, "0")}`,
      name: `Rider ${i}`,
      contact: `091700000${i}`,
      type: i % 2 === 0 ? "THREE_WHEEL" : "TWO_WHEEL",
      agencyId: agencyA.id,
    });
  }

  for (let i = 6; i <= 10; i++) {
    await db.orm.public.Rider.create({
      riderCode: `R${String(i).padStart(3, "0")}`,
      name: `Rider ${i}`,
      contact: `091700000${i}`,
      type: i % 2 === 0 ? "THREE_WHEEL" : "TWO_WHEEL",
      agencyId: agencyB.id,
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
    await db.close();
  });
