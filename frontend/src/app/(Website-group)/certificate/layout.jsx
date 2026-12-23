const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/certificate`;

export const metadata = {
  title: "Certifications & Standards | Ethical & Quality Assured – Malani Impex",
  description: "Explore the certifications and quality standards upheld by Malani Impex — SEDEX, fair trade compliance, AZO-free dyes, artisan welfare, and sustainable practices in every handcrafted product.",
  keywords: "SEDEX certified textile India, fair trade textiles, AZO free dyes certified, ethical textile certifications, sustainable textile manufacturer India",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Certifications & Standards | Ethical & Quality Assured – Malani Impex',
    description: 'SEDEX certified, fair trade compliant, AZO-free dyes — certifications ensuring ethical sourcing and artisan welfare at Malani Impex.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/logo/MalaniLogo.png`, width: 1200, height: 630, alt: 'Malani Impex Certifications' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Certifications & Standards | Ethical & Quality Assured – Malani Impex',
    description: 'SEDEX certified, fair trade compliant, AZO-free dyes — certifications ensuring ethical sourcing and artisan welfare at Malani Impex.',
    images: [`${BASE}/images/logo/MalaniLogo.png`],
  },
};

export default function CertificateLayout({ children }) {
  return children;
}
