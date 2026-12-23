const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/blog`;

export const metadata = {
  title: "Blog | Handcraft Stories, Artisan Heritage & Textile Insights – Malani Impex",
  description: "Explore the Malani Impex blog — stories of Indian artisans, traditional textile techniques, ethical craftsmanship, and sustainable fashion from Jaipur since 1981.",
  keywords: "Indian textile blog, handcraft stories, artisan heritage Jaipur, block print blog, ethical fashion insights, textile manufacturer blog India",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Blog | Handcraft Stories, Artisan Heritage & Textile Insights – Malani Impex',
    description: 'Stories of Indian artisans, traditional textile techniques, and ethical craftsmanship from Jaipur since 1981.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/logo/MalaniLogo.png`, width: 1200, height: 630, alt: 'Malani Impex Blog' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog | Handcraft Stories, Artisan Heritage & Textile Insights – Malani Impex',
    description: 'Stories of Indian artisans, traditional textile techniques, and ethical craftsmanship from Jaipur since 1981.',
    images: [`${BASE}/images/logo/MalaniLogo.png`],
  },
};

export default function BlogLayout({ children }) {
  return children;
}
