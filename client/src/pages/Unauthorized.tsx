import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <main className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-slate-50 px-6 py-12">

      <div className="w-full max-w-md text-center">

        {/* Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-10 w-10"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
            <path d="M12 8v4m0 4h.01" />
          </svg>
        </div>

        {/* Error Code */}
        <p className="mt-8 text-7xl font-bold tracking-tight text-indigo-600">
          403
        </p>

        {/* Heading */}
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
          Erişim Yetkiniz Yok
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Bu sayfayı görüntülemek için gerekli erişim yetkisine
          sahip değilsiniz.
        </p>

        {/* Navigation */}
        <Link
          to="/"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M19 12H5m7-7-7 7 7 7" />
          </svg>

          Ana Sayfaya Dön
        </Link>

      </div>

    </main>
  );
}