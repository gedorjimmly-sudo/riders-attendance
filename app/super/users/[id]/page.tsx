import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import EditUserForm from "./EditUserForm";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [user, agencies] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { agency: true } }),
    prisma.agency.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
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