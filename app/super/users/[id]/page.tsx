import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import EditUserForm from "./EditUserForm";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const db = getDb();
  const [user, agencies] = await Promise.all([
    db.orm.public.User.include("agency").first({ id }),
    db.orm.public.Agency.where({ active: true }).orderBy((a) => a.name.asc()).all(),
  ]);

  if (!user) return notFound();

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <a href="/super/users" className="text-blue-600 hover:underline text-sm">
          ← Back to Users
        </a>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Edit User</h1>
        <p className="text-gray-500 mt-1">{user.email}</p>
      </div>

      <EditUserForm
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          agencyId: user.agencyId,
          active: user.active,
        }}
        agencies={agencies}
      />
    </div>
  );
}