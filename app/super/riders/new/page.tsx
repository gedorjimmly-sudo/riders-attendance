"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Agency = { id: string; name: string };

export default function NewRiderPage() {
  const router = useRouter();
  const [agencies, setAgencies] = useState<Agency[]>([]);
  const [form, setForm] = useState({
    riderCode: "",
    name: "",
    contact: "",
    type: "TWO_WHEEL",
    agencyId: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/agencies")
      .then((res) => res.json())
      .then((data) => setAgencies(data))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/riders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create rider");
      setLoading(false);
      return;
    }

    router.push("/super/riders");
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <Link href="/super/riders" className="text-blue-600 hover:underline text-sm">
          ← Back to Riders
        </Link>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Add New Rider</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Driver's ID</label>
          <input
            type="text"
            required
            value={form.riderCode}
            onChange={(e) => setForm({ ...form, riderCode: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
            placeholder="e.g., R011"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rider's Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
            placeholder="Juan Dela Cruz"
          />
        </div>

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
          <label className="block text-sm font-medium text-gray-700 mb-1">Rider Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
          >
            <option value="TWO_WHEEL">2WH (Two Wheel)</option>
            <option value="THREE_WHEEL">3WH (Three Wheel)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Agency</label>
          <select
            required
            value={form.agencyId}
            onChange={(e) => setForm({ ...form, agencyId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
          >
            <option value="">-- Select Agency --</option>
            {agencies.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            {loading ? "Creating..." : "Create Rider"}
          </button>
          <Link
            href="/super/riders"
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}