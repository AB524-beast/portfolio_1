import Link from "next/link";
import { SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-surface-deep">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 font-mono text-[11px] tracking-[0.14em] sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="text-brass transition-colors hover:text-brass-hi"
          >
            {SITE.systemTag}{" "}
            <span className="text-muted">{"// "}{SITE.buildLabel}</span>
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted"
        >
          {SITE.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-ivory"
            >
              <span className="text-brass-dim">{item.code}</span>{" "}
              {item.label}
            </Link>
          ))}
        </nav>

        <div
          aria-label="External profiles and email"
          className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-brass/90"
        >
          {SITE.socials.map((social) =>
            social.external ? (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-teal"
              >
                [{social.label}]
              </a>
            ) : (
              <a
                key={social.label}
                href={social.href}
                className="transition-colors hover:text-pink"
              >
                [{social.label}]
              </a>
            ),
          )}
        </div>
      </div>
    </header>
  );
}
