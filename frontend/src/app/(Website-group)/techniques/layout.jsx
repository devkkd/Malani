const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/techniques`;

export const metadata = {
  title: "Craft Techniques | Traditional Indian Textile Arts – Malani Impex",
  description: "Explore the ancient craft techniques behind Malani Impex's handcrafted textiles — from hand block printing and embroidery to weaving and resist dyeing. Each technique tells a story of Rajasthan's rich artisan heritage.",
  keywords: "block print technique India, chikan embroidery, hand embroidery textile, applique work Jaipur, dabu print, kantha stitch, traditional Indian textile techniques",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Craft Techniques | Traditional Indian Textile Arts – Malani Impex',
    description: 'Explore ancient craft techniques — block printing, embroidery, weaving — behind every Malani Impex handcrafted textile.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/home/slider2.webp`, width: 1200, height: 630, alt: 'Traditional Indian Textile Techniques – Malani Impex' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Craft Techniques | Traditional Indian Textile Arts – Malani Impex',
    description: 'Explore ancient craft techniques — block printing, embroidery, weaving — behind every Malani Impex handcrafted textile.',
    images: [`${BASE}/images/home/slider2.webp`],
  },
};

export default function TechniquesLayout({ children }) {
  return children;
}
