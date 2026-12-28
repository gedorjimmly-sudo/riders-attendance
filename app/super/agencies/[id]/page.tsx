import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import EditAgencyForm from "./EditAgencyForm";

export default async function EditAgencyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const agency = await prisma.agency.findUnique({
    where: { id },
    include: {
      _count: { select: { riders: true, users: true } },
    },
  });

  if (!agency) return notFound();

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <a href="/super/agencies" className="text-blue-600 hover:underline text-sm">
          ← Back to Agencies
        </a>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Edit Agency</h1>
        <p className="text-gray-500 mt-1">
          {agency._count.riders} riders · {agency._count.users} users
        </p>
      </div>

      <EditAgencyForm agency={{ id: agency.id, name: agency.name, active: agency.active }} />
    </div>
  );
}