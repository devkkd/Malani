const BASE = 'https://www.malaniimpexinc.com';
const URL  = `${BASE}/contact`;

export const metadata = {
  title: "Contact Us | Get in Touch with Malani Impex",
  description: "Contact Malani Impex for wholesale textile inquiries, custom OEM orders, and B2B partnerships. Reach our team in Jaipur, India for handcrafted home textiles.",
  keywords: "contact Malani Impex, wholesale textile inquiry, B2B textile supplier India, OEM textile order, handcrafted textiles contact Jaipur",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Contact Us | Get in Touch with Malani Impex',
    description: 'Contact Malani Impex for wholesale textile inquiries, custom OEM orders, and B2B partnerships.',
    siteName: 'Malani Impex',
    images: [{ url: `${BASE}/images/logo/MalaniLogo.png`, width: 1200, height: 630, alt: 'Contact Malani Impex' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us | Get in Touch with Malani Impex',
    description: 'Contact Malani Impex for wholesale textile inquiries, custom OEM orders, and B2B partnerships.',
    images: [`${BASE}/images/logo/MalaniLogo.png`],
  },
};

export default function ContactLayout({ children }) {
  return children;
}
