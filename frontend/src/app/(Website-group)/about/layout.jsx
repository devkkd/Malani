const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/about`;

export const metadata = {
  title: "About Malani Impex | 43 Years of Ethical Handcrafted Textiles",
  description: "Discover the story of Malani Impex — a family-owned, women-led enterprise since 1981. Empowering 2,000+ artisans across India through ethical craftsmanship, sustainable practices, and traditional Rajasthani textile heritage.",
  keywords: "about Malani Impex, ethical textile manufacturer India, women-led artisan enterprise, Rajasthan handcrafted textiles, fair trade textiles Jaipur",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'About Malani Impex | 43 Years of Ethical Handcrafted Textiles',
    description: 'Discover the story of Malani Impex — a family-owned, women-led enterprise since 1981. Empowering 2,000+ artisans across India through ethical craftsmanship.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/about/about1.jpg`, width: 1200, height: 630, alt: 'Malani Impex – About Us' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Malani Impex | 43 Years of Ethical Handcrafted Textiles',
    description: 'Discover the story of Malani Impex — a family-owned, women-led enterprise since 1981. Empowering 2,000+ artisans across India.',
    images: [`${BASE}/images/about/about1.jpg`],
  },
};

export default function AboutLayout({ children }) {
  return children;
}
