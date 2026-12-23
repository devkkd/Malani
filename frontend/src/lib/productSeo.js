export const SITE_URL = "https://www.malaniimpexinc.com";
export const API_URL =
  process.env.NODE_ENV === "production"
    ? `${SITE_URL}/api`
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export function stripHtml(html) {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugToTitle(slug) {
  if (!slug || typeof slug !== "string") return "Product";
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function truncateAtWord(text, maxLength) {
  if (!text || text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[.,;:\-\s]+$/, "")}...`;
}

function getTechniqueNames(product) {
  const raw = Array.isArray(product?.technique)
    ? product.technique
    : product?.technique
    ? [product.technique]
    : [];
  return raw.map((t) => (typeof t === "object" ? t?.name : "")).filter(Boolean);
}

function getSeasonNames(product) {
  const raw = Array.isArray(product?.season)
    ? product.season
    : product?.season
    ? [product.season]
    : [];
  return raw.map((s) => (typeof s === "object" ? s?.name : "")).filter(Boolean);
}

export function buildProductCanonical(product, fallbackSlug = "") {
  const identifier = product?.slug || fallbackSlug;
  return `${SITE_URL}/product/${encodeURIComponent(identifier)}`;
}

export function buildAutoProductTitle(product) {
  const name = product?.name?.trim() || "Handcrafted Home Textile";
  const techniques = getTechniqueNames(product);
  if (techniques.length > 0) {
    const withTech = `${name} | ${techniques[0]} | Malani Impex`;
    if (withTech.length <= 70) return withTech;
  }
  return `${name} | Malani Impex`;
}

export function buildProductMetaTitle(product) {
  const custom = product?.metaData?.title?.trim();
  if (custom) return custom;
  return buildAutoProductTitle(product);
}

function getTitleBase(product) {
  const customTitle = product?.metaData?.title?.trim();
  const source = customTitle || product?.name?.trim() || "Handcrafted Home Textile";
  // Strip trailing brand suffix if present so it isn't repeated in the description
  return source
    .replace(/\s*\|\s*malani impex(?:\s*inc\.?)?\s*$/i, "")
    .replace(/\s*[-–—]\s*malani impex(?:\s*inc\.?)?\s*$/i, "")
    .trim();
}

export function buildAutoProductDescription(product) {
  // Always derive description from meta title (custom or auto-generated)
  const titleBase = getTitleBase(product);
  const titleLower = titleBase.toLowerCase();

  const techniques = getTechniqueNames(product).filter(
    (t) => !titleLower.includes(t.toLowerCase())
  );
  const materialRaw =
    product?.specifications?.material?.trim() ||
    product?.specifications?.fabric?.trim() ||
    "";
  const material =
    materialRaw && !titleLower.includes(materialRaw.toLowerCase())
      ? materialRaw
      : "";
  const categoryRaw = product?.category?.name?.trim() || "";
  const category =
    categoryRaw && !titleLower.includes(categoryRaw.toLowerCase())
      ? categoryRaw
      : "";
  const origin = product?.specifications?.placeOfOrigin?.trim() || "India";

  // Build description based on meta title as the primary anchor
  const parts = [`Shop ${titleBase}`];
  if (category) parts.push(`from our ${category} collection`);
  if (techniques.length > 0) parts.push(`crafted with ${techniques[0]}`);
  if (material) parts.push(`in ${material}`);

  const sentence = `${parts.join(", ")}. Ethically handcrafted by skilled artisans at Malani Impex, ${origin}. Available for wholesale, bulk & custom OEM orders.`;
  return truncateAtWord(sentence, 160);
}

export function buildProductMetaDescription(product) {
  const custom = product?.metaData?.description?.trim();
  if (custom) return custom;
  return buildAutoProductDescription(product);
}

export function buildProductKeywords(product) {
  const customKeywords = Array.isArray(product?.metaData?.keywords)
    ? product.metaData.keywords.map((k) => k?.trim()).filter(Boolean)
    : [];
  if (customKeywords.length > 0) return customKeywords;

  const auto = [
    product?.name,
    product?.category?.name,
    ...getTechniqueNames(product),
    ...getSeasonNames(product),
    product?.specifications?.material,
    product?.specifications?.fabric,
    product?.specifications?.pattern,
    product?.specifications?.style,
    "Malani Impex",
    "wholesale home textiles",
    "handcrafted India",
  ]
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);

  return [...new Set(auto)];
}

export function getProductImages(product) {
  if (!Array.isArray(product?.images)) return [];
  const valid = product.images.filter((img) => img?.url && img.url.trim());
  const primary = valid.filter((img) => img.isPrimary);
  const rest = valid.filter((img) => !img.isPrimary);
  return [...primary, ...rest].map((img) => img.url.trim());
}

export function serializeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

export function buildProductSchema(product, canonicalUrl) {
  const customSchemaRaw = product?.metaData?.schemaMarkup?.trim();
  if (customSchemaRaw) {
    try {
      const parsed = JSON.parse(customSchemaRaw);
      if (parsed && typeof parsed === "object") {
        return serializeJsonLd(parsed);
      }
    } catch {
      // Fall through to auto-generated schema if custom JSON is invalid
    }
  }

  const images = getProductImages(product);
  const plainDesc = stripHtml(product?.description);
  const description = plainDesc || buildAutoProductDescription(product);
  const techniques = getTechniqueNames(product);
  const seasons = getSeasonNames(product);
  const specs = product?.specifications || {};
  const firstTier = Array.isArray(product?.pricingTiers)
    ? product.pricingTiers[0]
    : null;
  const pricePerUnit = Number(firstTier?.pricePerUnit);
  const minQty = Number(firstTier?.minQuantity);

  const additionalProperty = [];
  const pushProp = (name, value) => {
    if (value && String(value).trim()) {
      additionalProperty.push({
        "@type": "PropertyValue",
        name,
        value: String(value).trim(),
      });
    }
  };

  pushProp("Technique", techniques.join(", "));
  pushProp("Season", seasons.join(", "));
  pushProp("Fabric", specs.fabric);
  pushProp("Style", specs.style);
  pushProp("Shape", specs.shape);
  pushProp("Closure Type", specs.closureType);
  pushProp("Color Technique", specs.colorTechnique);
  pushProp("Use", specs.use);

  const sizeList = Array.isArray(product?.sizes)
    ? product.sizes
        .filter((s) => s?.size && s.size.trim())
        .map((s) => (s.dimensions ? `${s.size} (${s.dimensions})` : s.size))
    : [];
  pushProp("Available Sizes", sizeList.join(", "));
  pushProp("OEM Service", product?.oemService);
  if (minQty > 0) pushProp("Minimum Order Quantity", String(minQty));
  if (product?.customization?.available) pushProp("Customization", "Available");

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: truncateAtWord(description, 5000),
    url: canonicalUrl,
    ...(images.length > 0 ? { image: images } : {}),
    ...(product.modelNumber
      ? { sku: product.modelNumber, mpn: product.modelNumber }
      : {}),
    brand: {
      "@type": "Brand",
      name: product.brandName || "Malani Impex Inc",
    },
    manufacturer: {
      "@type": "Organization",
      name: "Malani Impex Inc",
      url: SITE_URL,
    },
    ...(product.category?.name ? { category: product.category.name } : {}),
    ...(specs.material || specs.fabric
      ? { material: specs.material || specs.fabric }
      : {}),
    ...(specs.pattern ? { pattern: specs.pattern } : {}),
    ...(specs.placeOfOrigin
      ? { countryOfOrigin: { "@type": "Country", name: specs.placeOfOrigin } }
      : {}),
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
  };

  if (pricePerUnit > 0) {
    schema.offers = {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "USD",
      price: pricePerUnit.toFixed(2),
      availability:
        product.inStock === false
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Malani Impex Inc",
      },
      ...(minQty > 0
        ? {
            eligibleQuantity: {
              "@type": "QuantitativeValue",
              minValue: minQty,
            },
          }
        : {}),
    };
  }

  return serializeJsonLd(schema);
}

export function buildProductBreadcrumbSchema(product, canonicalUrl) {
  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: `${SITE_URL}/`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Collection",
      item: `${SITE_URL}/collection`,
    },
  ];

  if (product?.category?.name && product?.category?.slug) {
    items.push({
      "@type": "ListItem",
      position: items.length + 1,
      name: product.category.name,
      item: `${SITE_URL}/collection?category=${encodeURIComponent(
        product.category.slug
      )}`,
    });
  }

  items.push({
    "@type": "ListItem",
    position: items.length + 1,
    name: product?.name || "Product",
    item: canonicalUrl,
  });

  return serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  });
}
