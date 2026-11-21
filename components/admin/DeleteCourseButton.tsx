"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteCourseButton({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function onDelete() {
    if (!window.confirm(`Delete "${title}"? Past payment records are kept.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) router.refresh();
    else alert("Could not delete course");
  }
  return (
    <button onClick={onDelete} disabled={busy} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
      {busy ? "…" : "Delete"}
    </button>
  );
}
