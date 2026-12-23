const BASE = 'https://www.malaniimpexinc.com';
const API  =
  process.env.NODE_ENV === 'production'
    ? `${BASE}/api`
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function slugToTitle(slug) {
  if (!slug) return 'Technique';
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export async function generateMetadata({ params }) {
  const { technique_id } = await params;

  let name        = slugToTitle(technique_id);
  let description = `Explore handcrafted ${name} techniques by Malani Impex. Authentic Indian textile artistry and craftsmanship for wholesale buyers.`;
  let image       = `${BASE}/images/logo/MalaniLogo.png`;

  try {
    const res = await fetch(`${API}/techniques`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        const found = data.data.find((t) => t.slug === technique_id);
        if (found) {
          name = found.name;
          if (found.description) description = found.description.slice(0, 160);
          if (found.images?.[0]?.url) image = found.images[0].url;
        }
      }
    }
  } catch {
    // fallback
  }

  const title        = `${name} | Textile Craft Technique – Malani Impex`;
  const canonicalUrl = `${BASE}/techniques/${technique_id}`;

  return {
    title,
    description,
    keywords: `${name}, ${name} textile India, handcrafted ${name} Jaipur, Indian textile technique, Malani Impex`,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title,
      description,
      siteName: 'Malani Impex',
      images: [{ url: image, width: 1200, height: 630, alt: `${name} – Malani Impex` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default function TechniqueDetailLayout({ children }) {
  return children;
}
