import { MetadataRoute } from 'next';


export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://teacher-sathi.online';

  // Core public static routes
  const staticRoutes = [
    { path: '', priority: 1.0, changeFrequency: 'daily' as const },
    { path: '/resources/lesson-plans', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/resources/ncert', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/resources/mind-maps', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/resources/quiz-generator', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/pricing', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/support', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/support/contact', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/support/sitemap', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/privacy', priority: 0.5, changeFrequency: 'yearly' as const },
    { path: '/terms', priority: 0.5, changeFrequency: 'yearly' as const },
    { path: '/best-teaching-platform', priority: 0.9, changeFrequency: 'monthly' as const },
    // Competitor comparison pages
    { path: '/compare/teachersathi-vs-chatgpt', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/compare/teachersathi-vs-magicschool-ai', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/compare/teachersathi-vs-khanmigo', priority: 0.8, changeFrequency: 'weekly' as const },
    // Persona campaign pages
    { path: '/for/kvs-teachers', priority: 0.85, changeFrequency: 'weekly' as const },
    { path: '/for/cbse-teachers', priority: 0.85, changeFrequency: 'weekly' as const },
    { path: '/for/state-board-teachers', priority: 0.85, changeFrequency: 'weekly' as const },
  ];

  const sitemapEntries: MetadataRoute.Sitemap = staticRoutes.map(({path, ...fields}) => ({
    url: baseUrl + (path || '/'),
    ...fields,
  }));

  return sitemapEntries;
}
