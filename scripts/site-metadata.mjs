const SITE_NAME = 'Small Hyderabad';
const SOCIAL_IMAGE = '/social/small-hyderabad.jpg';
const IMAGE_ALT = 'Illustrated isometric map of Hussain Sagar with the Small Hyderabad gecko.';

function siteUrl(env) {
  const domain = env.SITE_URL || env.VERCEL_PROJECT_PRODUCTION_URL
    || (env.VERCEL_ENV === 'production' ? env.VERCEL_URL : undefined);
  if (!domain) return;
  const url = new URL(domain.includes('://') ? domain : `https://${domain}`);
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
    throw new Error('SITE_URL must be an HTTPS origin, such as https://example.com.');
  }
  return url.href;
}

export function siteMetadata(env) {
  const url = siteUrl(env);
  const robots = 'User-agent: *\nDisallow: /api/\n' + (url ? `Sitemap: ${url}sitemap.xml\n` : '');
  const sitemap = url
    ? '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + `  <url><loc>${url}</loc></url>\n</urlset>\n`
    : undefined;
  const crawlerFiles = [
    ['robots.txt', robots, 'text/plain'],
    ...(sitemap ? [['sitemap.xml', sitemap, 'application/xml']] : []),
  ];

  return {
    name: 'small-hyderabad-metadata',
    transformIndexHtml() {
      const meta = (key, value, attribute = 'property') => ({
        tag: 'meta', injectTo: 'head', attrs: { [attribute]: key, content: value },
      });
      const tags = env.VERCEL_ENV === 'preview' ? [meta('robots', 'noindex', 'name')] : [];
      if (!url) return tags;
      const image = new URL(SOCIAL_IMAGE, url).href;
      return [
        ...tags,
        { tag: 'link', injectTo: 'head', attrs: { rel: 'canonical', href: url } },
        meta('og:url', url),
        meta('og:image', image),
        meta('og:image:type', 'image/jpeg'),
        meta('og:image:width', '1200'),
        meta('og:image:height', '630'),
        meta('og:image:alt', IMAGE_ALT),
        meta('twitter:card', 'summary_large_image', 'name'),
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
            url,
            image,
            inLanguage: 'en-IN',
          }),
        },
      ];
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
