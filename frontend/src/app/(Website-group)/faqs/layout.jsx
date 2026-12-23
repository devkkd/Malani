const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/faqs`;

export const metadata = {
  title: "FAQs | Wholesale Textile Questions Answered – Malani Impex",
  description: "Find answers to frequently asked questions about Malani Impex — wholesale ordering, minimum quantities, custom designs, shipping, certifications, and our ethical manufacturing process.",
  keywords: "textile wholesale FAQs, minimum order quantity India, custom textile design FAQ, Malani Impex questions, B2B textile FAQ",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'FAQs | Wholesale Textile Questions Answered – Malani Impex',
    description: 'Answers to frequently asked questions about wholesale ordering, custom designs, shipping, certifications, and ethical manufacturing.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/logo/MalaniLogo.png`, width: 1200, height: 630, alt: 'Malani Impex FAQs' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FAQs | Wholesale Textile Questions Answered – Malani Impex',
    description: 'Answers to frequently asked questions about wholesale ordering, custom designs, shipping, certifications, and ethical manufacturing.',
    images: [`${BASE}/images/logo/MalaniLogo.png`],
  },
};

export default function FaqsLayout({ children }) {
  return children;
}
