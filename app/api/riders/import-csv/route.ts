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
      return NextResponse.json({ error: "CSV is empty" }, { status: 400 });
    }

    const headers = lines[0].split(",").map((h) => h.trim());
    const driverIdIdx = headers.indexOf("Driver ID");
    const driverNameIdx = headers.indexOf("Driver Name");
    const agencyIdx = headers.indexOf("Agency");
    const statusIdx = headers.indexOf("SPX Status");

    if (driverIdIdx === -1 || driverNameIdx === -1 || agencyIdx === -1) {
      return NextResponse.json(
        { error: "CSV must have 'Driver ID', 'Driver Name', and 'Agency' columns" },
        { status: 400 }
      );
    }

    // Load existing agencies
    const db = getDb();
    const agencies = await db.orm.public.Agency.all();
    const agencyMap = new Map(agencies.map((a) => [a.name.toLowerCase(), a.id]));

    // Collect all rows first
    const rows: { driverId: string; driverName: string; agencyName: string; status: string }[] = [];
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const rowNum = i + 1;
      const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));

      if (cols.length < Math.max(driverIdIdx, driverNameIdx, agencyIdx) + 1) {
        errors.push(`Row ${rowNum}: Not enough columns`);
        continue;
      }

      const driverId = cols[driverIdIdx];
      const driverName = cols[driverNameIdx];
      const agencyName = cols[agencyIdx];
      const status = statusIdx >= 0 ? cols[statusIdx] : "Active";

      if (!driverId || !driverName || !agencyName) {
        errors.push(`Row ${rowNum}: Missing required field`);
        continue;
      }

      rows.push({ driverId, driverName, agencyName, status });
    }

    // Create new agencies first (batch)
    const newAgencyNames = new Set<string>();
    for (const row of rows) {
      const key = row.agencyName.toLowerCase();
      if (!agencyMap.has(key)) newAgencyNames.add(row.agencyName);
    }

    let newAgencies = 0;
    for (const name of newAgencyNames) {
      try {
        const newAgency = await db.orm.public.Agency.create({ name });
        agencyMap.set(name.toLowerCase(), newAgency.id);
        newAgencies++;
      } catch (e) {
        // Skip kung may error (duplicate)
      }
    }

    // Now insert riders (batch createAll para mabilis)
    const ridersToCreate = rows.map((row) => ({
      riderCode: row.driverId,
      name: row.driverName,
      contact: null,
      type: "TWO_WHEEL" as const,
      agencyId: agencyMap.get(row.agencyName.toLowerCase())!,
      active: row.status.toLowerCase() === "active",
    })).filter((r) => r.agencyId);

    // Skip duplicates the way `skipDuplicates` did: drop codes that already
    // exist and duplicates within the batch itself.
    const codes = ridersToCreate.map((r) => r.riderCode);
    const existingRiders = codes.length
      ? await db.orm.public.Rider.where((rider) => rider.riderCode.in(codes)).all()
      : [];
    const existingCodes = new Set(existingRiders.map((r) => r.riderCode));
    const seen = new Set<string>();
    const toInsert = ridersToCreate.filter((r) => {
      if (existingCodes.has(r.riderCode) || seen.has(r.riderCode)) return false;
      seen.add(r.riderCode);
      return true;
    });
    if (toInsert.length > 0) {
      await db.orm.public.Rider.createAll(toInsert);
    }

    // Check kung ilan ang na-import
    const success = toInsert.length;
    const failed = rows.length - success;

    return NextResponse.json({
      success,
      newAgencies,
      failed,
      errors: failed > 0 ? [`${failed} rows skipped (duplicates or errors)`] : [],
    });
  } catch (error: any) {
    console.error("Import error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}