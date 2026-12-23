import {
  buildProductMetaTitle,
  buildProductMetaDescription,
  buildProductKeywords,
  getProductImages,
  buildProductCanonical,
} from "@/lib/productSeo";

const API =
  process.env.NODE_ENV === "production"
    ? "https://www.malaniimpexinc.com/api"
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function generateMetadata({ params }) {
  const { product_id } = await params;

  try {
    const res  = await fetch(`${API}/products/${product_id}`, {
      next: { revalidate: 3600 },
    });
    const data = await res.json();

    if (!data.success || !data.data) {
      return { title: "Product | Malani Impex" };
    }

    const p = data.data;

    // Uses custom metaData if set, otherwise auto-generates from meta title
    const title       = buildProductMetaTitle(p);
    const description = buildProductMetaDescription(p);  // auto-derives from title
    const keywords    = buildProductKeywords(p).join(", ");
    const images      = getProductImages(p);
    const canonical   = buildProductCanonical(p);

    return {
      title,
      description,
      keywords,
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
        },
      },
      alternates: { canonical },
      openGraph: {
        title,
        description,
        url: canonical,
        images: images.length ? [{ url: images[0] }] : [],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: images.length ? [images[0]] : [],
      },
    };
  } catch {
    return { title: "Product | Malani Impex" };
  }
}

export default function ProductLayout({ children }) {
  return children;
}
