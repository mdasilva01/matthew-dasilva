import Link from "next/link";

const NAV = [];

export function SiteHeader() {
  return (
    <header className="relative z-10 flex items-center justify-between px-6 py-6">
      <Link href="/" className="font-display text-lg italic">
      </Link>
      {/* <nav className="flex gap-6">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className="label">
            {item.label}
          </Link>
        ))}
      </nav> */}
    </header>
  );
}
