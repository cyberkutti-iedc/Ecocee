/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: 'https://ecocee.in',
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
    '/kode/docs',
    '/kode/docs/*',
    '/dotpaper',
    '/dotpaper/*',
    '/mero',
    '/mero/*',
    '/privacy-policy',
    '/privacy-policy/*',
    '/terms-and-conditions',
    '/terms-and-conditions/*',
    '/apple-icon.png',
    '/icon.png',
    '/icon.svg',
    '/manifest.json',
  ],
  transform: async (config, path) => {
    const exactPriorities = {
      '/': 1.0,
      '/kode': 0.9,
      '/kode/guide': 0.85,
      '/kode/examples': 0.85,
      '/kode/showcase': 0.85,
      '/showcase': 0.85,
      '/solutions': 0.9,
      '/technology': 0.8,
      '/about': 0.8,
      '/careers': 0.6,
      '/privacy': 0.5,
      '/terms': 0.5,
      '/legal': 0.5,
    };

    let priority = exactPriorities[path];
    if (priority === undefined) {
      if (path.startsWith('/solutions/')) {
        priority = 0.85;
      } else if (path.startsWith('/kode/guide/')) {
        priority = 0.8;
      } else {
        priority = 0.5;
      }
    }

    return {
      loc: path,
      changefreq: path === '/' ? 'weekly' : 'monthly',
      priority,
      lastmod: new Date().toISOString(),
    };
  },
};

module.exports = config;
