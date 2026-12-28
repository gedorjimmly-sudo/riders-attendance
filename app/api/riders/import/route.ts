import { NextResponse } from "next/server";
import { getDb } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((line) => line.trim());

    if (lines.length < 2) {
      return NextResponse.json({ error: "CSV is empty or has no data rows" }, { status: 400 });
    }

    const dataLines = lines.slice(1);

    const db = getDb();
    const agencies = await db.orm.public.Agency.all();
    const agencyMap = new Map(agencies.map((a) => [a.name.toLowerCase(), a.id]));

    let success = 0;
    const errors: string[] = [];

    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i];
      const rowNum = i + 2;

      const cols = line.split(",").map((c) => c.trim());
      if (cols.length < 5) {
        errors.push(`Row ${rowNum}: Not enough columns (expected 5)`);
        continue;
      }

      const [riderCode, name, contact, type, agencyName] = cols;

      if (!riderCode || !name || !contact || !type || !agencyName) {
        errors.push(`Row ${rowNum}: Missing required field`);
        continue;
      }

      if (type !== "TWO_WHEEL" && type !== "THREE_WHEEL") {
        errors.push(`Row ${rowNum}: Invalid type "${type}"`);
        continue;
      }

      const agencyId = agencyMap.get(agencyName.toLowerCase());
      if (!agencyId) {
        errors.push(`Row ${rowNum}: Agency "${agencyName}" not found`);
        continue;
      }

      try {
        const duplicate = await db.orm.public.Rider.where({ riderCode }).first();
        if (duplicate) {
          errors.push(`Row ${rowNum}: Rider Code "${riderCode}" already exists`);
          continue;
        }
        await db.orm.public.Rider.create({
          riderCode,
          name,
          contact,
          type: type as "TWO_WHEEL" | "THREE_WHEEL",
          agencyId,
        });
        success++;
      } catch (err: any) {
        errors.push(`Row ${rowNum}: ${err.message}`);
      }
    }

    return NextResponse.json({
      success,
      failed: errors.length,
      errors,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Import failed" }, { status: 500 });
  }
}