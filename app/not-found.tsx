import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">
        404
      </p>
      <h1 className="font-display text-3xl font-extrabold">Halaman tidak ditemukan</h1>
      <Link
        href="/"
        className="text-sm font-medium text-brand underline-offset-4 hover:underline"
      >
        Kembali ke portal
      </Link>
    </div>
  );
}
