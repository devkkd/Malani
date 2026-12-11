import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/website/Container";
import { Clock, ArrowLeft, Globe, Layers } from "lucide-react";

const BASE = "https://www.malaniimpexinc.com";
const API =
  process.env.NODE_ENV === "production"
    ? `${BASE}/api`
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

async function getBlog(slug) {
  try {
    const res = await fetch(`${API}/blogs/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success && data.data ? data.data : null;
  } catch {
    return null;
  }
}

function getValidatedBlog(blog, category, language) {
  if (!blog) return null;
  const actualCat = blog.techniqueCategorySlug || "general";
  const actualLang = blog.language || "english";
  if (category !== actualCat || language !== actualLang) return null;
  return { blog, actualCat, actualLang };
}

export async function generateMetadata({ params }) {
  const { category, language, slug } = await params;
  const rawBlog = await getBlog(slug);
  const validated = getValidatedBlog(rawBlog, category, language);

  if (!validated) {
    return {
      title: "Post Not Found – Malani Impex",
    };
  }

  const { blog, actualCat, actualLang } = validated;
  const canonicalUrl = `${BASE}/blog/${actualCat}/${actualLang}/${blog.slug}`;
  const title = `${blog.seo?.metaTitle || blog.title} – Malani Impex`;
  const description = blog.seo?.metaDescription || blog.excerpt || "";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: "article",
      images: blog.coverImage?.url ? [{ url: blog.coverImage.url }] : [],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { category, language, slug } = await params;
  const rawBlog = await getBlog(slug);
  const validated = getValidatedBlog(rawBlog, category, language);

  if (!validated) {
    notFound();
  }

  const { blog, actualCat, actualLang } = validated;

  const schema = blog.seo?.schemaMarkup
    ? blog.seo.schemaMarkup
    : JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.seo?.metaDescription || blog.excerpt || "",
        image: blog.coverImage?.url || "",
        inLanguage: actualLang,
        author: {
          "@type": "Organization",
          name: blog.author || "Malani Impex",
          url: BASE,
        },
        publisher: {
          "@type": "Organization",
          name: "Malani Impex",
          logo: {
            "@type": "ImageObject",
            url: `${BASE}/images/logo/MalaniLogo.png`,
          },
        },
        datePublished: blog.publishedAt,
        dateModified: blog.updatedAt,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${BASE}/blog/${actualCat}/${actualLang}/${blog.slug}`,
        },
        keywords: (blog.seo?.keywords || blog.tags || []).join(", "),
        about: blog.techniqueCategoryName
          ? { "@type": "Thing", name: blog.techniqueCategoryName }
          : undefined,
      });

  const formattedDate = new Date(blog.publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <article className="w-full bg-[#FFFEF5] py-12 px-4 md:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schema }}
      />
      <Container>
        {/* ── Back + Breadcrumb ── */}
        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-black/40">
          <Link href="/blog" className="flex items-center gap-1.5 text-[#666141] hover:underline">
            <ArrowLeft size={14} /> Blog
          </Link>
          {blog.techniqueCategoryName && (
            <>
              <span>/</span>
              <Link
                href={`/blog?category=${blog.techniqueCategorySlug}`}
                className="hover:text-[#666141] capitalize"
              >
                {blog.techniqueCategoryName}
              </Link>
            </>
          )}
          {blog.language && (
            <>
              <span>/</span>
              <Link
                href={`/blog?language=${blog.language}`}
                className="hover:text-[#666141] capitalize"
              >
                {blog.language}
              </Link>
            </>
          )}
        </div>

        <div className="max-w-3xl mx-auto">
          {/* ── Category + Language badges ── */}
          <div className="flex flex-wrap gap-2 mb-5">
            {blog.techniqueCategoryName && (
              <Link
                href={`/blog?category=${blog.techniqueCategorySlug}`}
                className="flex items-center gap-1 text-xs text-[#666141] border border-[#666141]/30 px-3 py-1 rounded-full hover:bg-[#666141] hover:text-[#FFFEF5] transition-colors"
              >
                <Layers size={10} /> {blog.techniqueCategoryName}
              </Link>
            )}
            {blog.language && (
              <Link
                href={`/blog?language=${blog.language}`}
                className="flex items-center gap-1 text-xs text-black/50 border border-black/10 px-3 py-1 rounded-full capitalize hover:bg-black/5 transition-colors"
              >
                <Globe size={10} /> {blog.language}
              </Link>
            )}
          </div>

          {/* ── Title ── */}
          <h1 className="text-3xl md:text-4xl lg:text-5xl text-black leading-tight mb-6">
            {blog.title}
          </h1>

          {/* ── Meta Row ── */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-black/50 mb-10 pb-6 border-b border-[#666141]/10">
            <span className="font-medium text-[#666141]">{blog.author || "Malani Impex"}</span>
            <span>{formattedDate}</span>
            <span className="flex items-center gap-1.5">
              <Clock size={13} /> {blog.readTime || 5} min read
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
          <div
            className="prose-malani max-w-none"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />

          {/* ── Bottom Tags ── */}
          {blog.tags?.length > 0 && (
            <div className="mt-12 pt-8 border-t border-[#666141]/10 flex flex-wrap gap-2">
              <span className="text-sm text-black/50 mr-2">Tags:</span>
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
