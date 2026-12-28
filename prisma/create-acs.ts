import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Get all agencies (exclude Agency A and Agency B - test agencies)
  const agencies = await prisma.agency.findMany({
    where: {
      name: {
        notIn: ["Agency A", "Agency B"],
      },
    },
    orderBy: { name: "asc" },
  });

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
    const existing = await prisma.user.findFirst({
      where: {
        role: "AC",
        agencyId: agency.id,
      },
    });

    if (existing) {
      console.log(`⏭️  Skipped ${agency.name} — AC already exists (${existing.email})`);
      skipped++;
      continue;
    }

    try {
      const user = await prisma.user.create({
        data: {
          email,
          name: `AC - ${agency.name}`,
          passwordHash,
          role: "AC",
          agencyId: agency.id,
          active: true,
        },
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
    await prisma.$disconnect();
  });