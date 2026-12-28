import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import EditRiderForm from "./EditRiderForm";

export default async function EditRiderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [rider, agencies] = await Promise.all([
    prisma.rider.findUnique({ where: { id } }),
    prisma.agency.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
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