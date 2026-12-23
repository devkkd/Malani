const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/process`;

export const metadata = {
  title: "Our Craft Process | From Artisan Hands to Your Home – Malani Impex",
  description: "Discover the meticulous handcrafting process behind every Malani Impex product — from raw material sourcing and ethical production to sustainable packaging and worldwide delivery.",
  keywords: "textile manufacturing process India, handcraft production Jaipur, ethical sourcing textiles, sustainable packaging India, artisan production process",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Our Craft Process | From Artisan Hands to Your Home – Malani Impex',
    description: 'From raw material sourcing to sustainable packaging — the meticulous handcrafting process behind every Malani Impex product.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/empowerment/empowerment2.webp`, width: 1200, height: 630, alt: 'Malani Impex Craft Process' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Craft Process | From Artisan Hands to Your Home – Malani Impex',
    description: 'From raw material sourcing to sustainable packaging — the meticulous handcrafting process behind every Malani Impex product.',
    images: [`${BASE}/images/empowerment/empowerment2.webp`],
  },
};

export default function ProcessLayout({ children }) {
  return children;
}
