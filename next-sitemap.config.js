/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: 'https://kode.ecocee.in',
  generateRobotsTxt: false,
  generateIndexSitemap: true,
  exclude: [
    '/api/*',
    '/admin',
    '/dashboard',
    '/dashboard/*',
    '/internship-certificate',
    '/docs',
    '/docs/*',
    '/dotpaper',
    '/dotpaper/*',
    '/mero',
    '/mero/*',
    '/privacy-policy',
    '/privacy-policy/*',
    '/apple-icon.png',
    '/icon.png',
    '/icon.svg',
    '/manifest.json',
    // Ecocee agency-only routes (served on ecocee.in, not the Kode subdomain)
    '/',
    '/about',
    '/about/*',
    '/careers',
    '/careers/*',
    '/kuttai',
    '/kuttai/*',
    '/legal',
    '/legal/*',
    '/privacy',
    '/privacy/*',
    '/showcase',
    '/showcase/*',
    '/solutions',
    '/solutions/*',
    '/technology',
    '/technology/*',
    '/terms',
    '/terms/*',
  ],
  transform: async (config, path) => {
    // Normalize Kode routes: strip the /kode prefix so they map to the subdomain root
    let normalized = path;
    if (normalized === '/kode') normalized = '/';
    else if (normalized.startsWith('/kode/')) normalized = normalized.slice('/kode'.length);

    // Skip anything not under /kode
    if (path !== '/kode' && !path.startsWith('/kode/')) return null;

    const exactPriorities = {
      '/': 1.0,
      '/guide': 0.9,
      '/playground': 0.85,
      '/examples': 0.85,
      '/showcase': 0.85,
    };

    let priority = exactPriorities[normalized];
    if (priority === undefined) {
      if (normalized.startsWith('/guide/')) {
        priority = 0.8;
      } else {
        priority = 0.5;
      }
    }

    return {
      loc: normalized,
      changefreq: normalized === '/' ? 'weekly' : 'monthly',
      priority,
      lastmod: new Date().toISOString(),
    };
  },
};

module.exports = config;