import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact software developer and voice actor Amartya Bhaskar by email or through his profile links.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  const emailLink = SITE.socials.find((s) => s.label === "EMAIL");

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-slab text-3xl font-bold text-ivory">Contact</h1>
      <p className="mt-3 text-sm text-muted">
        No forms, backend, or tracking — just direct email and links.
      </p>
      {emailLink ? (
        <a
          href={emailLink.href}
          className="brass-button mt-6 inline-block rounded-[3px] px-5 py-2.5 font-mono text-xs font-bold tracking-[0.14em]"
        >
          SEND EMAIL
        </a>
      ) : null}
    </section>
  );
}
