"use client";

import { useState } from "react";

type Agency = { id: string; name: string };
type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  agencyId: string | null;
  active: boolean;
};

export default function EditUserForm({
  user,
  agencies,
}: {
  user: User;
  agencies: Agency[];
}) {
  const [form, setForm] = useState({
    name: user.name,
    role: user.role,
    agencyId: user.agencyId || "",
    active: user.active,
    newPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const res = await fetch(`/api/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to update user");
      return;
    }

    setSuccess("User updated successfully!");
    setForm({ ...form, newPassword: "" });
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input
          type="email"
          disabled
          value={user.email}
          className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-100 text-gray-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value, agencyId: "" })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
        >
          <option value="AC">Agency Coordinator (AC)</option>
          <option value="HUB_ADMIN">Hub Admin</option>
          <option value="SUPER_ADMIN">Super Admin</option>
        </select>
      </div>

      {form.role === "AC" && (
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
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          New Password (optional)
        </label>
        <input
          type="password"
          value={form.newPassword}
          onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
          placeholder="Leave blank to keep current password"
        />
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
      {success && <div className="bg-green-50 text-green-700 p-3 rounded-md text-sm">{success}</div>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
        <a
          href="/super/users"
          className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}