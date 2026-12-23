import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/website/Container";
import { Clock, ArrowLeft, Globe, Layers, Tag, Calendar } from "lucide-react";

const BASE = "https://www.malaniimpexinc.com";
const API  =
  process.env.NODE_ENV === "production"
    ? `${BASE}/api`
    : (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api");

const LANG_CODE = {
  english: "en", hindi: "hi", french: "fr", german: "de",
  spanish: "es", italian: "it", portuguese: "pt",
  arabic: "ar", japanese: "ja", chinese: "zh",
};

async function getBlog(slug) {
  try {
    const res  = await fetch(`${API}/blogs/${slug}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success && data.data ? data.data : null;
  } catch {
    return null;
  }
}

// ── Metadata ──────────────────────────────────────────────────────
export async function generateMetadata({ params }) {
  const { category, language, slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) return { title: "Post Not Found – Malani Impex", robots: { index: false, follow: false } };

  const actualCat  = blog.techniqueCategorySlug || "general";
  const actualLang = blog.language              || "english";
  const langCode   = LANG_CODE[actualLang]      || "en";
  const canonical  = `${BASE}/blog/${actualCat}/${actualLang}/${blog.slug}`;
  const title      = `${blog.seo?.metaTitle || blog.title} – Malani Impex`;
  const description = blog.seo?.metaDescription || blog.excerpt || "";
  const ogImage    = blog.seo?.ogImage || blog.coverImage?.url || "";

  return {
    title,
    description,
    keywords: blog.seo?.keywords?.join(", ") || blog.tags?.join(", ") || "",
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    alternates: {
      canonical,
      languages: { [langCode]: canonical },
    },
    openGraph: {
      title, description, type: "article",
      url: canonical,
      publishedTime: blog.publishedAt,
      modifiedTime: blog.updatedAt,
      authors: [blog.author || "Malani Impex"],
      section: blog.techniqueCategoryName || "Blog",
      tags: blog.tags || [],
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: blog.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title, description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

// ── Page ──────────────────────────────────────────────────────────
export default async function BlogPostPage({ params }) {
  const { category, language, slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) notFound();

  const actualCat  = blog.techniqueCategorySlug || "general";
  const actualLang = blog.language              || "english";
  const langCode   = LANG_CODE[actualLang]      || "en";
  const langLabel  = actualLang.charAt(0).toUpperCase() + actualLang.slice(1);
  const catLabel   = blog.techniqueCategoryName || "General";
  const canonical  = `${BASE}/blog/${actualCat}/${actualLang}/${blog.slug}`;

  const formattedDate = new Date(blog.publishedAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  // ── JSON-LD BlogPosting ───────────────────────────────────────
  const schema = blog.seo?.schemaMarkup || JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.seo?.metaDescription || blog.excerpt || "",
    image: blog.coverImage?.url
      ? { "@type": "ImageObject", url: blog.coverImage.url, description: blog.coverImage.alt || blog.title }
      : undefined,
    inLanguage: langCode,
    url: canonical,
    author: { "@type": "Organization", name: blog.author || "Malani Impex", url: BASE },
    publisher: {
      "@type": "Organization", name: "Malani Impex", url: BASE,
      logo: { "@type": "ImageObject", url: `${BASE}/images/logo/MalaniLogo.png` },
    },
    datePublished: blog.publishedAt,
    dateModified: blog.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    keywords: (blog.seo?.keywords || blog.tags || []).join(", "),
    articleSection: catLabel,
    wordCount: blog.content
      ? blog.content.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length
      : undefined,
    timeRequired: `PT${blog.readTime || 5}M`,
    ...(blog.techniqueCategoryName && {
      about: { "@type": "Thing", name: blog.techniqueCategoryName },
    }),
  });

  // ── BreadcrumbList JSON-LD ────────────────────────────────────
  const breadcrumbSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home",    item: BASE },
      { "@type": "ListItem", position: 2, name: "Blog",    item: `${BASE}/blog` },
      { "@type": "ListItem", position: 3, name: catLabel,  item: `${BASE}/blog?category=${actualCat}` },
      { "@type": "ListItem", position: 4, name: langLabel, item: `${BASE}/blog?language=${actualLang}` },
      { "@type": "ListItem", position: 5, name: blog.title, item: canonical },
    ],
  });

  return (
    <article className="w-full bg-[#FFFEF5] py-12 px-4 md:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbSchema }} />

      <Container>
        {/* ── Breadcrumb nav ── */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-black/40">
            <li><Link href="/" className="hover:text-[#666141]">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/blog" className="flex items-center gap-1 text-[#666141] hover:underline">
                <ArrowLeft size={13} /> Blog
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/blog?category=${actualCat}`} className="hover:text-[#666141]">
                {catLabel}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/blog?language=${actualLang}`} className="capitalize hover:text-[#666141]">
                {langLabel}
              </Link>
            </li>
          </ol>
        </nav>

        <div className="max-w-3xl mx-auto">

          {/* ── Badges ── */}
          <div className="flex flex-wrap gap-2 mb-5">
            <Link
              href={`/blog?category=${actualCat}`}
              className="flex items-center gap-1 text-xs text-[#666141] border border-[#666141]/30 px-3 py-1 rounded-full hover:bg-[#666141] hover:text-[#FFFEF5] transition-colors"
            >
              <Layers size={10} /> {catLabel}
            </Link>
            <Link
              href={`/blog?language=${actualLang}`}
              className="flex items-center gap-1 text-xs text-[#666141] border border-[#666141]/30 px-3 py-1 rounded-full capitalize hover:bg-[#666141] hover:text-[#FFFEF5] transition-colors"
              hrefLang={langCode}
            >
              <Globe size={10} /> {langLabel}
            </Link>
            {(blog.tags || []).slice(0, 2).map((tag) => (
              <Link
                key={tag}
                href={`/blog?tag=${encodeURIComponent(tag)}`}
                className="flex items-center gap-1 text-xs text-black/40 border border-black/10 px-3 py-1 rounded-full hover:bg-[#666141]/5 transition-colors"
              >
                <Tag size={10} /> {tag}
              </Link>
            ))}
          </div>

          {/* ── Title ── */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl text-black leading-tight mb-6">
            {blog.title}
          </h1>

          {/* ── Meta row ── */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-black/50 mb-10 pb-6 border-b border-[#666141]/10">
            <span className="font-medium text-[#666141]">{blog.author || "Malani Impex"}</span>
            <span className="flex items-center gap-1.5">
              <Calendar size={12} />
              <time dateTime={blog.publishedAt}>{formattedDate}</time>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={12} /> {blog.readTime || 5} min read
            </span>
          </div>

          {/* ── Cover Image ── */}
          {blog.coverImage?.url && (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm mb-10 bg-[#E9E4B5]/20">
              <Image
                src={blog.coverImage.url}
                alt={blog.coverImage.alt || blog.title}
                fill
                sizes="(max-width: 768px) 100vw, 800px"
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* ── Excerpt ── */}
          {blog.excerpt && (
            <p className="text-lg md:text-xl text-black/70 leading-relaxed mb-8 italic border-l-2 border-[#666141] pl-5">
              {blog.excerpt}
            </p>
          )}

          {/* ── Content ── */}
          <div className="prose-malani max-w-none" dangerouslySetInnerHTML={{ __html: blog.content }} />

          {/* ── Bottom Tags ── */}
          {blog.tags?.length > 0 && (
            <div className="mt-12 pt-8 border-t border-[#666141]/10 flex flex-wrap items-center gap-2">
              <span className="text-sm text-black/50 mr-1">Tags:</span>
              {blog.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${encodeURIComponent(tag)}`}
                  className="text-xs text-[#666141] border border-[#666141]/30 px-3 py-1 rounded-full hover:bg-[#666141] hover:text-[#FFFEF5] transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          {/* ── CTA ── */}
          <div className="mt-14 p-8 bg-[#666141] text-[#FFFEF5] rounded-sm text-center space-y-4">
            <p className="text-xl font-normal">Interested in our handcrafted collections?</p>
            <Link
              href="/collection"
              className="inline-block border border-[#FFFEF5]/60 text-[#FFFEF5] px-8 py-3 rounded-full text-sm font-medium hover:bg-[#FFFEF5] hover:text-[#666141] transition-colors"
            >
              Explore Collection →
            </Link>
          </div>

        </div>
      </Container>
    </article>
  );
}
