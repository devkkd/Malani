const BASE = 'https://www.malaniimpexinc.com';
const API  =
  process.env.NODE_ENV === 'production'
    ? `${BASE}/api`
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function generateMetadata({ params }) {
  const { season_id } = await params;

  try {
    const res  = await fetch(`${API}/seasons/${season_id}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error('not found');
    const data = await res.json();

    if (!data.success || !data.data) throw new Error('not found');

    const s           = data.data;
    const canonicalUrl = `${BASE}/seasons/${s.slug}`;
    const title        = `${s.title || s.name} | Seasonal Textiles – Malani Impex`;
    const description  = s.subtitle || s.description
      ? `${s.subtitle || s.description} Shop the ${s.name} collection of handcrafted home textiles at Malani Impex.`.slice(0, 160)
      : `Shop the ${s.name} collection of handcrafted home textiles at Malani Impex — ethically made by skilled artisans in India.`;
    const image        = s.homeImage?.url || s.icon || `${BASE}/images/logo/MalaniLogo.png`;

    return {
      title,
      description,
      robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
      alternates: { canonical: canonicalUrl },
      openGraph: {
        type: 'website',
        url: canonicalUrl,
        title,
        description,
        siteName: 'Malani Impex',
        images: [{ url: image, width: 1200, height: 630, alt: `${s.name} – Malani Impex` }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
    };
  } catch {
    return {
      title: 'Seasonal Collection | Malani Impex',
      robots: { index: true, follow: true },
      alternates: { canonical: `${BASE}/seasons` },
    };
  }
}

export default function SeasonLayout({ children }) {
  return children;
}
