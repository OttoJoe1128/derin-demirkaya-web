export const dynamic = "force-dynamic";

import type { MetadataRoute } from 'next';
import { getStoredArtworks } from '@/lib/admin-store';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.NEXT_PUBLIC_STUDIO_LIVE !== '1') return [];
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3100';

  const staticPages = [
    '',
    '/tr',
    '/en',
    '/tr/shop',
    '/en/shop',
    '/tr/koleksiyon',
    '/en/koleksiyon',
    '/tr/arsiv',
    '/en/arsiv',
    '/tr/atolye',
    '/en/atolye',
    '/tr/hakkinda',
    '/en/hakkinda',
    '/tr/iletisim',
    '/en/iletisim',
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPages.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' || route === '/tr' ? 1.0 : 0.8,
  }));

  try {
    const artworks = await getStoredArtworks();
    const artworkRoutes: MetadataRoute.Sitemap = [];

    for (const art of artworks) {
      const artId = art.slug || art.id;
      for (const lang of ['tr', 'en']) {
        artworkRoutes.push({
          url: `${baseUrl}/${lang}/shop/${artId}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.7,
        });
        artworkRoutes.push({
          url: `${baseUrl}/${lang}/koleksiyon/${artId}`,
          lastModified: new Date(),
          changeFrequency: 'weekly',
          priority: 0.7,
        });
      }
    }

    return [...staticRoutes, ...artworkRoutes];
  } catch (error) {
    console.error('Sitemap artwork generation error:', error);
    return staticRoutes;
  }
}
