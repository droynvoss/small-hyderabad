import { homeCard } from './landmark-cards.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SITE_NAME = 'Small Hyderabad';
const DESCRIPTION = 'Explore the city of pearls, Hyderabad, in miniature. Follow the lanes around Charminar, watch trains, planes and buses cross the city, and see the lights come on at dusk.';
const SOCIAL_IMAGE = '/social/small-hyderabad.jpg';
const IMAGE_ALT = 'Hussain Sagar on the isometric map, with the pearl mascot and Small Hyderabad title.';

export function siteUrl(env) {
  const domain = env.SITE_URL || 'https://smallhyd.com';
  const url = new URL(domain.includes('://') ? domain : `https://${domain}`);
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_URL must be an HTTPS origin, such as https://example.com.');
  }
  return url.href;
}

export async function siteMetadata(env) {
  const url = siteUrl(env);
  const preview = env.VERCEL_ENV === 'preview';
  const previewHost = preview && /^[\w-]+\.vercel\.app$/.test(env.VERCEL_URL ?? '') ? env.VERCEL_URL : undefined;
  const imageBytes = await homeCard();
  const imageRevision = createHash('sha256').update(imageBytes).digest('hex').slice(0, 12);
  const imagePath = `${SOCIAL_IMAGE}?v=${imageRevision}`;
  const productionImage = new URL(imagePath, url).href;
  const image = previewHost ? new URL(imagePath, `https://${previewHost}`).href : productionImage;
  const robots = `User-agent: *\nDisallow: /api/\nSitemap: ${url}sitemap.xml\n`;
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + `  <url><loc>${url}</loc></url>\n</urlset>\n`;
  const crawlerFiles = [
    [SOCIAL_IMAGE.slice(1), imageBytes, 'image/jpeg'],
    ['robots.txt', robots, 'text/plain'],
    ['sitemap.xml', sitemap, 'application/xml'],
    ['license.txt', readFileSync(new URL('../LICENSE', import.meta.url), 'utf8'), 'text/plain'],
  ];

  return {
    name: 'small-hyderabad-metadata',
    transformIndexHtml(html) {
      const meta = (key, value, attribute = 'property') => ({
        tag: 'meta', injectTo: 'head', attrs: { [attribute]: key, content: value },
      });
      const tags = [
        ...(preview ? [meta('robots', 'noindex', 'name')] : []),
        { tag: 'link', injectTo: 'head', attrs: { rel: 'canonical', href: url } },
        meta('description', DESCRIPTION, 'name'),
        meta('og:title', SITE_NAME),
        meta('og:description', DESCRIPTION),
        meta('og:type', 'website'),
        meta('og:site_name', SITE_NAME),
        meta('og:url', url),
        meta('og:image', image),
        meta('og:image:type', 'image/jpeg'),
        meta('og:image:width', '2400'),
        meta('og:image:height', '1260'),
        meta('og:image:alt', IMAGE_ALT),
        meta('twitter:card', 'summary_large_image', 'name'),
        meta('twitter:title', SITE_NAME, 'name'),
        meta('twitter:description', DESCRIPTION, 'name'),
        meta('twitter:image', image, 'name'),
        meta('twitter:image:alt', IMAGE_ALT, 'name'),
        {
          tag: 'script',
          injectTo: 'head',
          attrs: { type: 'application/ld+json' },
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_NAME,
            description: DESCRIPTION,
            url,
            image: productionImage,
            inLanguage: 'en-IN',
          }),
        },
      ];
      return { html: html.replace('{{SITE_DESCRIPTION}}', DESCRIPTION), tags };
    },
    configureServer(server) {
      for (const [fileName, source, type] of crawlerFiles) {
        server.middlewares.use(`/${fileName}`, (_request, response) => {
          response.setHeader('Content-Type', `${type}; charset=utf-8`);
          response.end(source);
        });
      }
    },
    generateBundle() {
      for (const [fileName, source] of crawlerFiles) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}
