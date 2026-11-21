export default function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "SUCCESS" ? "bg-green-100 text-green-700" : status === "FAILED" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{status}</span>;
}
