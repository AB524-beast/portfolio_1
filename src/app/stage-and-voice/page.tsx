import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stage & Voice",
  description: "Anchoring and dubbing reel.",
};

export default function StageAndVoicePage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-slab text-3xl font-bold text-ivory">Stage &amp; Voice</h1>
      <p className="mt-3 font-mono text-xs text-muted">
        TODO: Anchoring and dubbing clips with captions (Phase 3).
      </p>
    </section>
  );
}
