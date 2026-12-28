"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Agency = { id: string; name: string };
type Rider = {
  id: string;
  riderCode: string;
  name: string;
  contact: string;
  type: string;
  agencyId: string;
  active: boolean;
};

export default function EditRiderForm({
  rider,
  agencies,
}: {
  rider: Rider;
  agencies: Agency[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    riderCode: rider.riderCode,
    name: rider.name,
    contact: rider.contact || "",
    type: rider.type,
    agencyId: rider.agencyId,
    active: rider.active,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/riders/${rider.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update rider");
      setLoading(false);
      return;
    }

    router.push("/super/riders");
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Driver's ID</label>
        <input
          type="text"
          required
          value={form.riderCode}
          onChange={(e) => setForm({ ...form, riderCode: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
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
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
        <input
          type="text"
          required
          value={form.contact || ""}
          onChange={(e) => setForm({ ...form, contact: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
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
          {agencies.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
          />
          Active (uncheck to deactivate)
        </label>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
        <a
          href="/super/riders"
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}