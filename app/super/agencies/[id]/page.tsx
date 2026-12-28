import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import EditAgencyForm from "./EditAgencyForm";

export default async function EditAgencyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const db = getDb();
  const agency = await db.orm.public.Agency
    .include("riders", (riders) => riders.count())
    .include("users", (users) => users.count())
    .first({ id });

  if (!agency) return notFound();

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <a href="/super/agencies" className="text-blue-600 hover:underline text-sm">
          ← Back to Agencies
        </a>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Edit Agency</h1>
        <p className="text-gray-500 mt-1">
          {agency.riders} riders · {agency.users} users
        </p>
      </div>

      <EditAgencyForm agency={{ id: agency.id, name: agency.name, active: agency.active }} />
    </div>
  );
}