"use client";
import { useState } from "react";

type Att = { id: string; rider: { riderCode: string; name: string }; agency: { name: string }; reportedStatus: string; reportedRemarks: string | null; verifiedStatus: string | null; };

export default function VerifyForm({ attendances }: { attendances: Att[] }) {
  const [list, setList] = useState(attendances);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function verify(id: string, status: string, remarks: string) {
    setLoadingId(id);
    const res = await fetch("/api/attendance/verify", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attendanceId: id, status, remarks }),
    });
    setLoadingId(null);
    if (res.ok) setList(list.map((a) => (a.id === id ? { ...a, verifiedStatus: status } : a)));
  }

  return (
    <div className="space-y-4">
      {list.map((a) => (
        <div key={a.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
          <div>
            <p className="font-medium">{a.agency.name} — {a.rider.riderCode} {a.rider.name}</p>
            <p className="text-sm text-gray-500">Reported: {a.reportedStatus} {a.reportedRemarks ? `(${a.reportedRemarks})` : ""}</p>
            <p className="text-sm text-gray-500">Verified: {a.verifiedStatus || "Pending"}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => verify(a.id, "VERIFIED", "OK")} disabled={loadingId === a.id} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Verify</button>
            <button onClick={() => verify(a.id, "DISPUTED", "Discrepancy found")} disabled={loadingId === a.id} className="px-3 py-1 bg-red-600 text-white rounded text-sm">Dispute</button>
          </div>
        </div>
      ))}
    </div>
  );
}
