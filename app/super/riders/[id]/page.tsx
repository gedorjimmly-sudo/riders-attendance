import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import EditRiderForm from "./EditRiderForm";

export default async function EditRiderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const db = getDb();
  const [rider, agencies] = await Promise.all([
    db.orm.public.Rider.first({ id }),
    db.orm.public.Agency.where({ active: true }).orderBy((a) => a.name.asc()).all(),
  ]);

  if (!rider) return notFound();

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <a href="/super/riders" className="text-blue-600 hover:underline text-sm">
          ← Back to Riders
        </a>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Edit Rider</h1>
        <p className="text-gray-500 mt-1">{rider.riderCode} — {rider.name}</p>
      </div>

      <EditRiderForm
        rider={{
          id: rider.id,
          riderCode: rider.riderCode,
          name: rider.name,
          contact: rider.contact ?? "",
          type: rider.type,
          agencyId: rider.agencyId,
          active: rider.active,
        }}
        agencies={agencies}
      />
    </div>
  );
}