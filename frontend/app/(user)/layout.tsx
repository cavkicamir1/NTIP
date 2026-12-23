// Stranice za prijavljene korisnike. Pristup bez cookieja blokira proxy.ts.
export default function UserLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>;
}
