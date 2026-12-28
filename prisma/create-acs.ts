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
  // Get all agencies (exclude Agency A and Agency B - test agencies)
  const agencies = await db.orm.public.Agency
    .where((agency) => agency.name.notIn(["Agency A", "Agency B"]))
    .orderBy((agency) => agency.name.asc())
    .all();

  console.log(`Found ${agencies.length} agencies to process`);

  const passwordHash = await bcrypt.hash("password123", 10);
  let created = 0;
  let skipped = 0;

  for (const agency of agencies) {
    // Generate email: ac@<agency-slug>.com
    const slug = agency.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .substring(0, 20);
    const email = `ac@${slug}.com`;

    // Check if AC already exists for this agency
    const existing = await db.orm.public.User
      .where({ role: "AC", agencyId: agency.id })
      .first();

    if (existing) {
      console.log(`⏭️  Skipped ${agency.name} — AC already exists (${existing.email})`);
      skipped++;
      continue;
    }

    try {
      const user = await db.orm.public.User.create({
        email,
        name: `AC - ${agency.name}`,
        passwordHash,
        role: "AC",
        agencyId: agency.id,
        active: true,
      });
      console.log(`✅ Created: ${user.email} (${agency.name})`);
      created++;
    } catch (err: any) {
      console.log(`❌ Failed for ${agency.name}: ${err.message}`);
    }
  }

  console.log(`\n📊 Summary: ${created} created, ${skipped} skipped`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.close();
  });
