const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/collection`;

export const metadata = {
  title: "Collection | Handcrafted Textiles & Home Décor – Malani Impex",
  description: "Explore Malani Impex's curated collection of handcrafted textiles — cushion covers, throws, quilts, poufs, curtains, handbags, and more. Ethically made by skilled artisans in Jaipur, India.",
  keywords: "wholesale cushion covers, handcrafted throws, embroidered poufs, block print quilts, home textiles wholesale India, Jaipur textile exporter",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Collection | Handcrafted Textiles & Home Décor – Malani Impex',
    description: 'Explore Malani Impex\'s curated collection of handcrafted textiles — cushion covers, throws, quilts, poufs, and more.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/home/slider1.webp`, width: 1200, height: 630, alt: 'Malani Impex Handcrafted Collection' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Collection | Handcrafted Textiles & Home Décor – Malani Impex',
    description: 'Explore Malani Impex\'s curated collection of handcrafted textiles — cushion covers, throws, quilts, poufs, and more.',
    images: [`${BASE}/images/home/slider1.webp`],
  },
};

export default function CollectionLayout({ children }) {
  return children;
}
