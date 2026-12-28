"use client";

import { useEffect, useState } from "react";

export default function ReportsPage() {
  const today = new Date().toISOString().split("T")[0];
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function loadReports() {
    setLoading(true);
    const res = await fetch(`/api/reports?from=${from}&to=${to}`);
    const json = await res.json();
    setData(json);
    setLoading(false);
  }

  useEffect(() => {
    loadReports();
  }, [from, to]);

  function exportCSV() {
    window.location.href = `/api/reports/export?from=${from}&to=${to}`;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
          <p className="text-gray-500 mt-1">Absence reports and agency performance</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-black"
            />
          </div>
          <button
            onClick={exportCSV}
            className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
          >
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {loading && <div className="p-8 text-center text-gray-500">Loading...</div>}

      {data && !loading && (
        <>
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <p className="text-lg font-semibold text-gray-800">
              Total Requests: {data.totalRequests}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Agency Performance</h2>
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Agency</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Riders</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Requests</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Approved</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Disapproved</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Pending</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Compliance</th>
                </tr>
              </thead>
              <tbody>
                {data.agencyStats.map((a: any, i: number) => (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{a.agency}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{a.totalRiders}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{a.totalRequests}</td>
                    <td className="px-4 py-3 text-sm text-green-700">{a.approved}</td>
                    <td className="px-4 py-3 text-sm text-red-700">{a.disapproved}</td>
                    <td className="px-4 py-3 text-sm text-orange-700">{a.pending}</td>
                    <td className="px-4 py-3 text-sm font-bold">{a.complianceRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Agency</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Rider</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Date</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Reason</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.requests.map((r: any) => (
                  <tr key={r.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800">{r.agency}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{r.rider}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(r.absenceDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{r.reason}</td>
                    <td className="px-4 py-3 text-sm">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}