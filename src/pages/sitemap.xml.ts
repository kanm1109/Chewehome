import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import site from '../data/site.json';

export const GET: APIRoute = async () => {
  const origin = site.siteOrigin.replace(/\/+$/, '');
  const publishedGuides = (await getCollection('guides'))
    .filter((g) => !g.data.draft)
    .sort((a, b) => a.id.localeCompare(b.id));

  const activeNiches = site.niches.filter((n) =>
    publishedGuides.some((g) => g.data.category === n.slug)
  );

  const staticLastMod = '2026-12-28';
  const urls: Array<{ loc: string; lastmod: string }> = [
    { loc: `${origin}/`, lastmod: staticLastMod },
    { loc: `${origin}/blog/`, lastmod: staticLastMod },
    ...activeNiches.map((n) => ({
      loc: `${origin}/category/${n.slug}/`,
      lastmod: staticLastMod,
    })),
    ...publishedGuides.map((g) => ({
      loc: `${origin}/guides/${g.id}/`,
      lastmod: g.data.updatedDate,
    })),
    { loc: `${origin}/about/`, lastmod: staticLastMod },
    { loc: `${origin}/contact/`, lastmod: staticLastMod },
    { loc: `${origin}/privacy-policy/`, lastmod: staticLastMod },
    { loc: `${origin}/affiliate-disclosure/`, lastmod: staticLastMod },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
