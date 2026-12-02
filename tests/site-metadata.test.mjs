import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { siteMetadata } from '../scripts/site-metadata.mjs';

const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function metadata(env) {
  const { html, tags } = siteMetadata(env).transformIndexHtml(index);
  return {
    html,
    canonical: tags.find(tag => tag.attrs.rel === 'canonical')?.attrs.href,
    meta: Object.fromEntries(tags.filter(tag => tag.tag === 'meta')
      .map(({ attrs }) => [attrs.property ?? attrs.name, attrs.content])),
  };
}

test('production metadata points crawlers to the JPEG on the canonical domain', () => {
  const { html, canonical, meta } = metadata({
    VERCEL_ENV: 'production', VERCEL_URL: 'example-production.vercel.app',
    VERCEL_PROJECT_PRODUCTION_URL: 'small-hyderabad.vercel.app',
  });
  assert.equal(canonical, 'https://smallhyd.com/');
  assert.equal(meta['og:url'], canonical);
  assert.match(meta['og:image'], /^https:\/\/smallhyd\.com\/social\/small-hyderabad\.jpg\?v=[a-f0-9]{12}$/);
  assert.equal(meta['twitter:image'], meta['og:image']);
  assert.equal(meta['og:image:width'], '2400');
  assert.equal(meta['og:image:height'], '1260');
  const about = html.match(/<p id="about-description">([^<]+)<\/p>/)?.[1];
  assert.equal(meta.description, about);
  assert.equal(meta['og:description'], about);
  assert.equal(meta['twitter:description'], about);
  assert.doesNotMatch(about, /—|hand-built/i);
  const jpeg = readFileSync(new URL('../public' + new URL(meta['og:image']).pathname, import.meta.url));
  assert.equal(jpeg.readUInt16BE(), 0xffd8);
});

test('Vercel previews inspect their own artwork while keeping the production canonical', () => {
  const { canonical, meta } = metadata({
    VERCEL_ENV: 'preview', VERCEL_URL: 'small-hyd-example.vercel.app',
  });
  assert.equal(meta.robots, 'noindex');
  assert.equal(meta['og:url'], canonical);
  assert.match(meta['og:image'], /^https:\/\/small-hyd-example\.vercel\.app\/social\/small-hyderabad\.jpg\?v=[a-f0-9]{12}$/);
});
