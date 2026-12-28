"use client";

import { useState } from "react";

type StatusData = {
  rider: any;
  requests: any[];
  attendances: any[];
};

export default function PublicStatusPage() {
  const [code, setCode] = useState("");
  const [data, setData] = useState<StatusData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setData(null);
    setLoading(true);

    const res = await fetch("/api/status?code=" + encodeURIComponent(code.trim().toUpperCase()));
    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error || "Rider not found");
      return;
    }

    setData(json);
  }

  const statusColors: Record<string, string> = {
    PENDING: "bg-orange-100 text-orange-800",
    APPROVED: "bg-green-100 text-green-800",
    DISAPPROVED: "bg-red-100 text-red-800",
    CANCELLED: "bg-gray-100 text-gray-800",
  };

  const attColors: Record<string, string> = {
    PRESENT: "bg-green-100 text-green-800",
    ABSENT: "bg-red-100 text-red-800",
    LATE: "bg-yellow-100 text-yellow-800",
    HALF_DAY: "bg-blue-100 text-blue-800",
    REST_DAY: "bg-purple-100 text-purple-800",
  };

  const attLabels: Record<string, string> = {
    PRESENT: "Present",
    ABSENT: "Absent",
    LATE: "Late",
    HALF_DAY: "Half Day",
    REST_DAY: "Rest Day",
  };

  const daysRemaining = data?.rider.deactivationEndDate
    ? Math.ceil((new Date(data.rider.deactivationEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Rider Attendance Check</h1>
          <p className="text-gray-500 mt-2">Enter your Driver ID to check your status</p>
        </div>

        <form onSubmit={handleSearch} className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g., 498889"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-md text-black text-lg"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
            >
              {loading ? "Searching..." : "Check Status"}
            </button>
          </div>

          {error && (
            <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>
          )}
        </form>

        {data && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Rider Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Driver ID</p>
                  <p className="font-medium text-gray-800">{data.rider.riderCode}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Name</p>
                  <p className="font-medium text-gray-800">{data.rider.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Type</p>
                  <p className="font-medium text-gray-800">
                    {data.rider.type === "THREE_WHEEL" ? "3WH" : "2WH"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Agency</p>
                  <p className="font-medium text-gray-800">{data.rider.agency}</p>
                </div>
              </div>
            </div>

            {(data.rider.deactivationType || data.rider.whitelisted) && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Account Status</h2>
                {data.rider.deactivationType === "PERMANENT" && (
                  <div className="bg-red-50 border border-red-300 rounded-lg p-4 mb-3">
                    <p className="font-bold text-red-800">PERMANENTLY DEACTIVATED</p>
                    <p className="text-sm text-red-600">This account has been permanently deactivated.</p>
                  </div>
                )}
                {data.rider.deactivationType === "TEMPORARY" && (
                  <div className="bg-orange-50 border border-orange-300 rounded-lg p-4 mb-3">
                    <p className="font-bold text-orange-800">TEMPORARILY DEACTIVATED</p>
                    <p className="text-sm text-orange-600">
                      Suspended until {new Date(data.rider.deactivationEndDate).toLocaleDateString()}.
                      {daysRemaining > 0 ? " " + daysRemaining + " days remaining." : " Suspension expired — waiting for reactivation approval."}
                    </p>
                  </div>
                )}
                {data.rider.whitelisted && (
                  <div className="bg-green-50 border border-green-300 rounded-lg p-4">
                    <p className="font-bold text-green-800">WHITELISTED</p>
                    <p className="text-sm text-green-600">This rider is whitelisted for multiple accounts.</p>
                  </div>
                )}
              </div>
            )}

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Requests</h2>
              {data.requests.length === 0 ? (
                <p className="text-gray-500 text-sm">No requests.</p>
              ) : (
                <div className="space-y-3">
                  {data.requests.map((r, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-800">
                            {r.requestType || "ABSENCE"} — {new Date(r.date).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-600">{r.reason}</p>
                        </div>
                        <span className={"px-2 py-1 rounded-full text-xs font-medium " + (statusColors[r.status] || "bg-gray-100")}>
                          {r.status}
                        </span>
                      </div>
                      {r.remarks && (
                        <p className="text-xs text-gray-500 mt-2">Remarks: {r.remarks}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Attendance</h2>
              {data.attendances.length === 0 ? (
                <p className="text-gray-500 text-sm">No attendance records.</p>
              ) : (
                <div className="space-y-3">
                  {data.attendances.map((a, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium text-gray-800">
                          {new Date(a.date).toLocaleDateString()}
                        </p>
                        <div className="flex gap-2">
                          <span className={"px-2 py-1 rounded-full text-xs font-medium " + (attColors[a.reportedStatus] || "bg-gray-100")}>
                            {attLabels[a.reportedStatus] || a.reportedStatus}
                          </span>
                          {a.verifiedStatus && (
                            <span className={"px-2 py-1 rounded-full text-xs font-medium " + (a.verifiedStatus === "VERIFIED" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800")}>
                              {a.verifiedStatus}
                            </span>
                          )}
                        </div>
                      </div>
                      {a.verificationRemarks && (
                        <p className="text-xs text-gray-500 mt-1">Hub Remarks: {a.verificationRemarks}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}