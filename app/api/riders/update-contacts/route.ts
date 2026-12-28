import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((line) => line.trim());
    if (lines.length < 2) return NextResponse.json({ error: "CSV is empty" }, { status: 400 });

    const headers = lines[0].split(",").map((h) => h.trim());
    const driverIdIdx = headers.indexOf("Driver ID");
    const contactIdx = headers.indexOf("Contact");

    if (driverIdIdx === -1 || contactIdx === -1) {
      return NextResponse.json({ error: "CSV must have 'Driver ID' and 'Contact' columns" }, { status: 400 });
    }

    let updated = 0;
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const rowNum = i + 1;
      const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      if (cols.length < Math.max(driverIdIdx, contactIdx) + 1) {
        errors.push(`Row ${rowNum}: Not enough columns`);
        continue;
      }
      const driverId = cols[driverIdIdx];
      const contact = cols[contactIdx];
      if (!driverId || !contact) {
        errors.push(`Row ${rowNum}: Missing Driver ID or Contact`);
        continue;
      }
      try {
        await prisma.rider.update({ where: { riderCode: driverId }, data: { contact } });
        updated++;
      } catch (err: any) {
        errors.push(`Row ${rowNum}: ${err.code === "P2025" ? `Driver ID "${driverId}" not found` : err.message}`);
      }
    }

    return NextResponse.json({ updated, failed: errors.length, errors });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
