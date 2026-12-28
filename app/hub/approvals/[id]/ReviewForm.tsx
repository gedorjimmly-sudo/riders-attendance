"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReviewForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [action, setAction] = useState<"APPROVE" | "DISAPPROVE" | null>(null);

  async function handleAction(type: "APPROVE" | "DISAPPROVE") {
    if (type === "DISAPPROVE" && !remarks.trim()) {
      setError("Please provide remarks for disapproval");
      return;
    }

    setError("");
    setAction(type);
    setLoading(true);

    const endpoint =
      type === "APPROVE"
        ? `/api/requests/${requestId}/approve`
        : `/api/requests/${requestId}/disapprove`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remarks }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to process request");
      setAction(null);
      return;
    }

    router.push("/hub/approvals");
    router.refresh();
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Decision</h2>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Remarks (required for disapproval)
        </label>
        <textarea
          rows={3}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
          placeholder="e.g., No available relief rider for this date..."
        />
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

      <div className="flex gap-3">
        <button
          onClick={() => handleAction("APPROVE")}
          disabled={loading}
          className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 font-medium"
        >
          {loading && action === "APPROVE" ? "Approving..." : "✅ Approve"}
        </button>
        <button
          onClick={() => handleAction("DISAPPROVE")}
          disabled={loading}
          className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 font-medium"
        >
          {loading && action === "DISAPPROVE" ? "Disapproving..." : "❌ Disapprove"}
        </button>
      </div>
    </div>
  );
}