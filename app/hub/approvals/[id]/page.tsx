import { getDb } from "@/lib/prisma";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import ReviewForm from "./ReviewForm";

export default async function ReviewRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;

  const db = getDb();
  const request = await db.orm.public.Request
    .include("rider")
    .include("agency")
    .include("requestedBy")
    .first({ id });

  if (!request) return notFound();

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <a href="/hub/approvals" className="text-blue-600 hover:underline text-sm">
          ← Back to Pending Approvals
        </a>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Review Request</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6 space-y-3">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500">Agency</p>
            <p className="font-medium text-gray-800">{request.agency.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Requested By</p>
            <p className="font-medium text-gray-800">{request.requestedBy.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Rider</p>
            <p className="font-medium text-gray-800">
              {request.rider.riderCode} — {request.rider.name}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Rider Type</p>
            <p className="font-medium text-gray-800">
              {request.rider.type === "THREE_WHEEL" ? "3WH" : "2WH"}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Absence Date</p>
            <p className="font-medium text-gray-800">
              {new Date(request.absenceDate).toLocaleDateString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Absence Type</p>
            <p className="font-medium text-gray-800">
              {request.absenceType === "WHOLE_DAY" ? "Whole Day" : "Half Day"}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Priority</p>
            <p className="font-medium text-gray-800">{request.priority}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Submitted</p>
            <p className="font-medium text-gray-800">
              {new Date(request.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t">
          <p className="text-xs text-gray-500">Reason</p>
          <p className="font-medium text-gray-800 mt-1">{request.reason}</p>
        </div>
      </div>

      <ReviewForm requestId={request.id} />
    </div>
  );
}