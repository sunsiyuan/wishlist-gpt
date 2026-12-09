import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide } from "../../../content/guides";
import { getSiteUrl } from "../../../lib/siteUrl";
import GuideShell from "../GuideShell";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: { type: "article", title: guide.title, description: guide.description, url: `/guides/${guide.slug}` },
  };
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const url = `${getSiteUrl()}/guides/${guide.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.description,
      dateModified: guide.updated,
      url,
      publisher: { "@type": "Organization", name: "WishlistGPT", url: getSiteUrl() },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faq.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ];
  const others = GUIDES.filter((other) => other.slug !== guide.slug);

  return (
    <GuideShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="pt-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{guide.title}</h1>
        <p className="mt-4 text-lg text-secondary dark:text-secondary-dark">{guide.description}</p>
        <p className="mt-2 text-xs text-secondary dark:text-secondary-dark">Updated {guide.updated}</p>

        {guide.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="text-xl font-semibold tracking-tight">{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed">{paragraph}</p>
            ))}
            {section.bullets ? (
              <ul className="mt-3 flex flex-col gap-2 pl-5 list-disc leading-relaxed">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <section className="mt-10 rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light p-6">
          <p className="font-semibold">Make your list in ChatGPT — free, and nobody you send it to needs an account.</p>
          <Link href="/" className="mt-4 inline-block rounded-button bg-accent text-accent-fg px-5 py-2.5 text-sm font-semibold no-underline">
            Add WishlistGPT to ChatGPT
          </Link>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">Questions</h2>
          <dl className="mt-3">
            {guide.faq.map((item) => (
              <div key={item.q} className="mt-5">
                <dt className="font-semibold">{item.q}</dt>
                <dd className="m-0 mt-1 leading-relaxed text-secondary dark:text-secondary-dark">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        {others.length ? (
          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">More guides</h2>
            <ul className="mt-3 flex flex-col gap-2 pl-5 list-disc">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link href={`/guides/${other.slug}`}>{other.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </GuideShell>
  );
}
