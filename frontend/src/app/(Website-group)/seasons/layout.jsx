const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/seasons`;

export const metadata = {
  title: "Seasonal Collections | Handcrafted Textiles for Every Season – Malani Impex",
  description: "Browse Malani Impex's seasonal collections of ethically handcrafted textiles and home décor. Thoughtfully curated designs inspired by India's rich traditions — perfect for every season and occasion.",
  keywords: "seasonal home textiles India, festival collection cushion covers, summer throws, winter home décor, handcrafted seasonal textiles Jaipur",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Seasonal Collections | Handcrafted Textiles for Every Season – Malani Impex',
    description: 'Browse seasonal collections of ethically handcrafted textiles and home décor — curated for every season and occasion.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/home/slider1.webp`, width: 1200, height: 630, alt: 'Malani Impex Seasonal Collections' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Seasonal Collections | Handcrafted Textiles for Every Season – Malani Impex',
    description: 'Browse seasonal collections of ethically handcrafted textiles and home décor — curated for every season and occasion.',
    images: [`${BASE}/images/home/slider1.webp`],
  },
};

export default function SeasonsLayout({ children }) {
  return children;
}
