"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ImportRidersPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select a CSV file");
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/riders/import-csv", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Import failed");
      return;
    }

    setResult(data);
  }

  function downloadTemplate() {
    const csv = `riderCode,name,contact,type,agencyName
R101,Juan Dela Cruz,09171111111,TWO_WHEEL,Agency A
R102,Pedro Santos,09172222222,THREE_WHEEL,Agency A
R103,Maria Lopez,09173333333,TWO_WHEEL,Agency B`;

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "riders-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-6">
        <Link href="/super/riders" className="text-blue-600 hover:underline text-sm">
          ← Back to Riders
        </Link>
        <h1 className="text-3xl font-bold text-gray-800 mt-2">Import Riders from CSV</h1>
        <p className="text-gray-500 mt-1">Bulk upload riders using a CSV file</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="font-semibold text-blue-800 mb-2">CSV Format</h2>
        <p className="text-sm text-blue-700 mb-2">
          Ang CSV ay dapat may mga sumusunod na columns:
        </p>
        <code className="block bg-white p-3 rounded text-xs text-gray-800 mb-3">
          riderCode,name,contact,type,agencyName
        </code>
        <ul className="text-sm text-blue-700 list-disc list-inside space-y-1">
          <li><strong>riderCode</strong> — unique ID (e.g., R101)</li>
          <li><strong>name</strong> — full name</li>
          <li><strong>contact</strong> — phone number</li>
          <li><strong>type</strong> — TWO_WHEEL or THREE_WHEEL</li>
          <li><strong>agencyName</strong> — dapat existing na agency name (e.g., Agency A)</li>
        </ul>
        <button
          onClick={downloadTemplate}
          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
        >
          ⬇ Download Template CSV
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">CSV File</label>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

        <button
          type="submit"
          disabled={loading || !file}
          className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 font-medium"
        >
          {loading ? "Importing..." : "Import CSV"}
        </button>
      </form>

      {result && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
          <h2 className="font-semibold text-green-800 mb-3">Import Results</h2>
          <div className="space-y-2 text-sm">
            <p className="text-green-700">
              ✅ <strong>{result.success}</strong> riders imported successfully
            </p>
            {result.failed > 0 && (
              <>
                <p className="text-red-600">
                  ❌ <strong>{result.failed}</strong> rows failed
                </p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-red-600 font-medium">
                    Show failed rows
                  </summary>
                  <ul className="mt-2 space-y-1 text-xs text-red-600 list-disc list-inside">
                    {result.errors?.map((err: string, i: number) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </details>
              </>
            )}
          </div>
          <Link
            href="/super/riders"
            className="inline-block mt-4 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
          >
            Go to Riders List
          </Link>
        </div>
      )}
    </div>
  );
}