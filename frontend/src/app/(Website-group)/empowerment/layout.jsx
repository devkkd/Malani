const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/empowerment`;

export const metadata = {
  title: "Women's Empowerment | Artisan Stories & Impact – Malani Impex",
  description: "Learn how Malani Impex empowers 2,000+ women artisans across India with fair wages, dignified workspaces, and economic independence. A legacy of women-led craftsmanship since 1981.",
  keywords: "women artisan empowerment India, fair wage textile workers, women-led textile enterprise, ethical fashion India, artisan welfare Jaipur",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: "Women's Empowerment | Artisan Stories & Impact – Malani Impex",
    description: 'How Malani Impex empowers 2,000+ women artisans with fair wages, dignified workspaces, and economic independence since 1981.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/empowerment/empowerment1.webp`, width: 1200, height: 630, alt: "Women Artisan Empowerment – Malani Impex" }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Women's Empowerment | Artisan Stories & Impact – Malani Impex",
    description: 'How Malani Impex empowers 2,000+ women artisans with fair wages, dignified workspaces, and economic independence since 1981.',
    images: [`${BASE}/images/empowerment/empowerment1.webp`],
  },
};

export default function EmpowermentLayout({ children }) {
  return children;
}
