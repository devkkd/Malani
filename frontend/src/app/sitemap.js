const BASE = 'https://www.malaniimpexinc.com';

const API =
  process.env.NODE_ENV === 'production'
    ? 'https://www.malaniimpexinc.com/api'
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// ── Fetch helpers ─────────────────────────────────────────────────
async function fetchAll(endpoint) {
  try {
    const res = await fetch(`${API}/${endpoint}?limit=1000`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.success ? data.data : [];
  } catch {
    return [];
  }
}

// ── Sitemap ───────────────────────────────────────────────────────
export default async function sitemap() {
  const lastmod = new Date().toISOString();

  // ── Static routes ────────────────────────────────────────────
  const staticRoutes = [
    { url: `${BASE}/`,            changeFrequency: 'daily',   priority: 1.0 },
    { url: `${BASE}/about`,       changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/collection`,  changeFrequency: 'daily',   priority: 0.9 },
    { url: `${BASE}/techniques`,  changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/seasons`,     changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/empowerment`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/certificate`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/process`,     changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/blog`,        changeFrequency: 'daily',   priority: 0.8 },
    { url: `${BASE}/contact`,     changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/faqs`,        changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/privacy-policy`,       changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/terms-and-conditions`, changeFrequency: 'yearly', priority: 0.4 },
  ].map((r) => ({ ...r, lastModified: lastmod }));

  // ── Fetch dynamic data in parallel ──────────────────────────
  const [products, blogs, techniques, seasons] = await Promise.all([
    fetchAll('products'),
    fetchAll('blogs'),
    fetchAll('techniques'),
    fetchAll('seasons'),
  ]);

  // ── Dynamic: Products (/product/[slug]) ──────────────────────
  const productRoutes = products
    .filter((p) => p.slug && p.active !== false)
    .map((p) => ({
      url: `${BASE}/product/${p.slug}`,
      lastModified: p.updatedAt || p.createdAt || lastmod,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  // ── Dynamic: Blogs (/blog/[category]/[language]/[slug]) ─────
  const blogRoutes = blogs
    .filter((b) => b.slug && b.active !== false)
    .map((b) => ({
      url: `${BASE}/blog/${b.techniqueCategorySlug || 'general'}/${b.language || 'english'}/${b.slug}`,
      lastModified: b.updatedAt || b.publishedAt || lastmod,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

  // ── Dynamic: Technique pages (/techniques/[slug]) ────────────
  const techniqueRoutes = techniques
    .filter((t) => t.slug)
    .map((t) => ({
      url: `${BASE}/techniques/${t.slug}`,
      lastModified: t.updatedAt || lastmod,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  // ── Dynamic: Season pages (/seasons/[slug]) ──────────────────
  const seasonRoutes = seasons
    .filter((s) => s.slug)
    .map((s) => ({
      url: `${BASE}/seasons/${s.slug}`,
      lastModified: s.updatedAt || lastmod,
      changeFrequency: 'weekly',
      priority: 0.75,
    }));

  return [
    ...staticRoutes,
    ...productRoutes,
    ...blogRoutes,
    ...techniqueRoutes,
    ...seasonRoutes,
  ];
}
