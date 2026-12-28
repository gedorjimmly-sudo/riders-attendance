"use client";
import { useState } from "react";

type RiderData = { riderId: string; riderCode: string; name: string; status: string; remarks: string; };

export default function AttendanceForm({ initialData }: { initialData: RiderData[] }) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function updateStatus(riderId: string, status: string) {
    setData(data.map((r) => (r.riderId === riderId ? { ...r, status } : r)));
  }

  async function handleSubmit() {
    setLoading(true); setMessage("");
    const today = new Date().toISOString().split("T")[0];
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: today, records: data.map((r) => ({ riderId: r.riderId, status: r.status, remarks: r.remarks })) }),
    });
    setLoading(false);
    setMessage(res.ok ? "✅ Attendance submitted! Hub Management will verify." : "❌ Failed to submit.");
  }

  return (
    <div>
      <table className="w-full bg-white rounded-lg shadow overflow-hidden">
        <thead className="bg-gray-50 border-b">
          <tr><th className="text-left px-6 py-3">Rider</th><th className="text-left px-6 py-3">Status</th></tr>
        </thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.riderId} className="border-b">
              <td className="px-6 py-4">{r.riderCode} — {r.name}</td>
              <td className="px-6 py-4">
                <select value={r.status} onChange={(e) => updateStatus(r.riderId, e.target.value)} className="border px-2 py-1 rounded">
                  <option value="PRESENT">Present</option>
                  <option value="ABSENT">Absent</option>
                  <option value="LATE">Late</option>
                  <option value="HALF_DAY">Half Day</option>
                  <option value="REST_DAY">Rest Day</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={handleSubmit} disabled={loading} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
        {loading ? "Submitting..." : "Submit Attendance"}
      </button>
      {message && <p className="mt-3 text-sm text-gray-700">{message}</p>}
    </div>
  );
}