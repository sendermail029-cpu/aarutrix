"use client";

import { useRouter } from "next/navigation";

export default function EnquiryActions({ id, isRead }: { id: number; isRead: boolean }) {
  const router = useRouter();
  const call = async (method: "PATCH" | "DELETE") => {
    if (method === "DELETE" && !window.confirm("Delete this enquiry?")) return;
    await fetch(`/api/admin/enquiries/${id}`, { method });
    router.refresh();
  };
  return (
    <div className="flex gap-2">
      <button onClick={() => call("PATCH")} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50">
        {isRead ? "Mark unread" : "Mark read"}
      </button>
      <button onClick={() => call("DELETE")} className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
        Delete
      </button>
    </div>
  );
}
