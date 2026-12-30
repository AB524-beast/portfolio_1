import { SITE } from "@/lib/site";

export function JsonLd() {
  const siteUrl = new URL("/", SITE.siteUrl).toString();
  const personId = `${siteUrl}#person`;
  const websiteId = `${siteUrl}#website`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: SITE.displayName,
        url: siteUrl,
        jobTitle: "Software Developer and Voice Actor",
        description: SITE.tagline,
        sameAs: SITE.socials
          .filter((social) => social.external)
          .map((social) => social.href),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: `${SITE.displayName} Portfolio`,
        inLanguage: "en",
        author: { "@id": personId },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
      }}
    />
  );
}