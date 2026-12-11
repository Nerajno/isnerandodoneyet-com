// Open Graph and Twitter card tags (#21). Social scrapers don't run JS, so the
// build bakes the home page's set into index.html; applyMeta keeps the text
// tags in step on navigation. Per-page cards for scrapers need prerendering (#29).
import { SITE_NAME, SITE_URL, type PageMeta } from './pageMeta';

export const OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: 1200,
  height: 630,
  alt: "IsNerandoDoneYet: Is Nerando done yet? Nerando Johnson's public goals since 2021, every talk, article and project linked to proof.",
};

/** og:* tags use the `property` attribute, twitter:* use `name`. */
export type SocialTag = { attr: 'property' | 'name'; key: string; content: string };

/** The site-wide set for the served HTML. No og:url: one static URL would be wrong on every other page. */
export function socialTags(meta: PageMeta): SocialTag[] {
  const og = (key: string, content: string): SocialTag => ({ attr: 'property', key: `og:${key}`, content });
  const tw = (key: string, content: string): SocialTag => ({ attr: 'name', key: `twitter:${key}`, content });
  return [
    og('type', 'website'),
    og('site_name', SITE_NAME),
    og('title', meta.title),
    og('description', meta.description),
    og('image', OG_IMAGE.url),
    og('image:width', String(OG_IMAGE.width)),
    og('image:height', String(OG_IMAGE.height)),
    og('image:alt', OG_IMAGE.alt),
    tw('card', 'summary_large_image'),
    tw('title', meta.title),
    tw('description', meta.description),
    tw('image', OG_IMAGE.url),
    tw('image:alt', OG_IMAGE.alt),
  ];
}
