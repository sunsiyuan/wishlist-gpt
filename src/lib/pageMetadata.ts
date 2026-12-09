import type { Metadata } from "next";

/**
 * Per-page metadata in one shape, so no page half-inherits the homepage's Open Graph / Twitter
 * tags (title, description and URL). The preview image comes from the nearest opengraph-image file.
 */
export function pageMetadata(params: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  robots?: Metadata["robots"];
  /** For pages without their own opengraph-image file: reuse the homepage card. */
  homepageImage?: boolean;
}): Metadata {
  const { title, description, path, type = "website", robots, homepageImage } = params;
  const images = homepageImage ? ["/opengraph-image"] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: "WishlistGPT", title, description, url: path, ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(images ? { images } : {}) },
    ...(robots ? { robots } : {}),
  };
}
