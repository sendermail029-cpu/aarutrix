import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center">
      <div>
        <p className="text-6xl font-extrabold text-brand-700">404</p>
        <h1 className="mt-3 text-2xl">Page not found</h1>
        <p className="mt-2 text-slate-600">The page you are looking for doesn&apos;t exist or has been moved.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn-primary">Go home</Link>
          <Link href="/courses" className="btn-outline">View courses</Link>
        </div>
      </div>
    </div>
  );
}
