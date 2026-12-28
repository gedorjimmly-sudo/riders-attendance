"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Rider = { id: string; riderCode: string; name: string; type: string };

const REQUEST_TYPES = [
  { value: "ABSENCE", label: "Absence" },
  { value: "PERMANENT_DEACTIVATION", label: "Permanent Deactivation" },
  { value: "TEMPORARY_DEACTIVATION", label: "Temporary Deactivation" },
  { value: "REACTIVATION", label: "Reactivation" },
  { value: "WHITELISTING", label: "Whitelisting" },
];

export default function NewRequestPage() {
  const router = useRouter();
  const [riders, setRiders] = useState<Rider[]>([]);
  const [form, setForm] = useState({
    requestType: "ABSENCE",
    riderId: "",
    absenceDate: "",
    absenceType: "WHOLE_DAY",
    reason: "",
    isEmergency: false,
    effectiveDate: "",
    durationDays: 3,
    contact: "",
    plateNumber: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/riders?mine=1")
      .then((res) => res.json())
      .then((data) => setRiders(data))
      .catch(() => {});
  }, []);

  const today = new Date().toISOString().split("T")[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to submit request");
      setLoading(false);
      return;
    }

    router.push("/ac/requests");
    router.refresh();
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link href="/ac/requests" className="text-blue-600 hover:underline text-sm">
          ← Back to My Requests
        </Link>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">File Request</h1>
        <p className="text-gray-500 mt-1">Submit request for Hub Management approval</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Request Type</label>
          <select
            required
            value={form.requestType}
            onChange={(e) => setForm({ ...form, requestType: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
          >
            {REQUEST_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rider</label>
          <select
            required
            value={form.riderId}
            onChange={(e) => setForm({ ...form, riderId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
          >
            <option value="">-- Select Rider --</option>
            {riders.map((r) => (
              <option key={r.id} value={r.id}>
                {r.riderCode} — {r.name} ({r.type === "THREE_WHEEL" ? "3WH" : "2WH"})
              </option>
            ))}
          </select>
        </div>

        {form.requestType === "ABSENCE" && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Absence Date</label>
              <input
                type="date"
                required
                min={today}
                value={form.absenceDate}
                onChange={(e) => setForm({ ...form, absenceDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Absence Type</label>
              <select
                value={form.absenceType}
                onChange={(e) => setForm({ ...form, absenceType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
              >
                <option value="WHOLE_DAY">Whole Day</option>
                <option value="HALF_DAY">Half Day</option>
              </select>
            </div>
          </>
        )}

        {form.requestType === "PERMANENT_DEACTIVATION" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Effective Date</label>
            <input
              type="date"
              required
              value={form.effectiveDate}
              onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
            />
          </div>
        )}

        {form.requestType === "TEMPORARY_DEACTIVATION" && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={form.effectiveDate}
                onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (days)</label>
              <input
                type="number"
                required
                min={1}
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                placeholder="e.g., 3 or 5"
              />
              <p className="text-xs text-gray-500 mt-1">3 days for minor violation, 5 days for major</p>
            </div>
          </>
        )}

        {form.requestType === "REACTIVATION" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Effective Date</label>
            <input
              type="date"
              required
              value={form.effectiveDate}
              onChange={(e) => setForm({ ...form, effectiveDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
            />
          </div>
        )}

        {form.requestType === "WHITELISTING" && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
              <input
                type="text"
                required
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                placeholder="09171234567"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Plate Number (optional)</label>
              <input
                type="text"
                value={form.plateNumber}
                onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                placeholder="e.g., M123AB"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Reason / Violation</label>
          <textarea
            required
            rows={3}
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
            placeholder="e.g., Personal emergency, Violation details, etc."
          />
        </div>

        {form.requestType === "ABSENCE" && (
          <div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.isEmergency}
                onChange={(e) => setForm({ ...form, isEmergency: e.target.checked })}
              />
              Emergency (same-day or late notice)
            </label>
          </div>
        )}

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>
          <Link
            href="/ac/requests"
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}