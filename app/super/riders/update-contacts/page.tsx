"use client";

import { useState } from "react";
import Link from "next/link";

export default function UpdateContactsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { setError("Please select a CSV file"); return; }
    setError(""); setResult(null); setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/riders/update-contacts", { method: "POST", body: formData });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Update failed"); return; }
    setResult(data);
  }

  function downloadTemplate() {
    const csv = `Driver ID,Contact\n498889,09171234567\n498146,09171234568`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "contacts-template.csv"; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <Link href="/super/riders" className="text-blue-600 hover:underline text-sm">← Back to Riders</Link>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Update Contact Numbers</h1>
        <p className="text-gray-500 mt-1">Bulk update rider contact numbers via CSV</p>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="font-semibold text-blue-800 mb-2">CSV Format</h2>
        <code className="block bg-white p-3 rounded text-xs text-gray-800 mb-3">Driver ID,Contact</code>
        <button onClick={downloadTemplate} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium">⬇ Download Template CSV</button>
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">CSV File</label>
          <input type="file" accept=".csv" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
        </div>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}
        <button type="submit" disabled={loading || !file} className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 font-medium">{loading ? "Updating..." : "Update Contacts"}</button>
      </form>
      {result && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
          <h2 className="font-semibold text-green-800 mb-3">Update Results</h2>
          <p className="text-green-700">✅ <strong>{result.updated}</strong> contact(s) updated</p>
          {result.failed > 0 && <p className="text-red-600 mt-1">❌ <strong>{result.failed}</strong> failed</p>}
        </div>
      )}
    </div>
  );
}
