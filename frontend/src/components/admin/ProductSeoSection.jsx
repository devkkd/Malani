"use client";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import {
  SITE_URL,
  buildAutoProductDescription,
  buildAutoProductTitle,
} from "@/lib/productSeo";

export default function ProductSeoSection({
  productData,
  techniques = [],
  categories = [],
  onMetaChange,
}) {
  const [kwInput, setKwInput] = useState("");

  const metaData = {
    title: "",
    description: "",
    keywords: [],
    schemaMarkup: "",
    ...(productData?.metaData || {}),
  };

  // Resolve selected technique/category names for live auto-generated previews
  const selectedTechIds = Array.isArray(productData?.technique)
    ? productData.technique
    : productData?.technique
    ? [productData.technique]
    : [];
  const resolvedTechniques = selectedTechIds
    .map((t) => {
      if (t && typeof t === "object" && t.name) return t;
      return techniques.find((item) => item._id === t);
    })
    .filter(Boolean);

  const resolvedCategory =
    productData?.category && typeof productData.category === "object"
      ? productData.category
      : categories.find((c) => c._id === productData?.category) || null;

  const previewProduct = {
    ...productData,
    technique: resolvedTechniques,
    category: resolvedCategory,
  };

  const autoTitle = buildAutoProductTitle(previewProduct);
  const autoDescription = buildAutoProductDescription(previewProduct);
  const canonicalUrl = `${SITE_URL}/product/${productData?.slug || "product-slug"}`;

  const displayTitle = metaData.title?.trim() || autoTitle;
  const displayDesc = metaData.description?.trim() || autoDescription;

  const titleLen = (metaData.title || "").length;
  const descLen = (metaData.description || "").length;

  let schemaError = "";
  if (metaData.schemaMarkup?.trim()) {
    try {
      const parsed = JSON.parse(metaData.schemaMarkup);
      if (!parsed || typeof parsed !== "object") {
        schemaError = "Schema markup must be a valid JSON object.";
      }
    } catch (err) {
      schemaError = `Invalid JSON: ${err.message}`;
    }
  }

  const addKeyword = () => {
    const k = kwInput.trim();
    if (!k) return;
    const current = Array.isArray(metaData.keywords) ? metaData.keywords : [];
    if (!current.includes(k)) {
      onMetaChange({ ...metaData, keywords: [...current, k] });
    }
    setKwInput("");
  };

  const removeKeyword = (kw) => {
    const current = Array.isArray(metaData.keywords) ? metaData.keywords : [];
    onMetaChange({
      ...metaData,
      keywords: current.filter((item) => item !== kw),
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <div className="mb-4">
        <h2 className="text-xl font-medium text-gray-900">
          SEO, Meta &amp; Schema
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          All fields are optional — if left blank, Meta Title, Meta Description,
          Canonical URL, Robots (<code>index, follow</code>), and Product Schema
          are automatically generated from product details.
        </p>
      </div>

      {/* Live SERP Preview */}
      <div className="border border-gray-200 rounded-lg p-4 bg-[#FFFEF5] mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
          Google Search Preview
        </p>
        <p className="text-[#1a0dab] text-lg font-medium truncate">
          {displayTitle}
        </p>
        <p className="text-[#006621] text-xs my-0.5 truncate">{canonicalUrl}</p>
        <p className="text-sm text-gray-600 line-clamp-2">{displayDesc}</p>
        <p className="text-[11px] text-gray-400 mt-2">
          Robots: <span className="font-medium text-green-700">index, follow</span>{" "}
          · Canonical: Auto
        </p>
      </div>

      <div className="space-y-4">
        {/* Meta Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Meta Title{" "}
            <span className="text-gray-400 font-normal">(optional)</span>
            <span
              className={`ml-2 text-xs font-normal ${
                titleLen > 60 ? "text-orange-600" : "text-gray-400"
              }`}
            >
              {titleLen}/160 (recommended 50–60)
            </span>
          </label>
          <input
            type="text"
            maxLength={160}
            value={metaData.title || ""}
            onChange={(e) =>
              onMetaChange({ ...metaData, title: e.target.value })
            }
            placeholder={autoTitle}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none text-sm"
          />
        </div>

        {/* Meta Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Meta Description{" "}
            <span className="text-gray-400 font-normal">(optional)</span>
            <span
              className={`ml-2 text-xs font-normal ${
                descLen > 160 ? "text-orange-600" : "text-gray-400"
              }`}
            >
              {descLen}/500 (recommended 140–160)
            </span>
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={metaData.description || ""}
            onChange={(e) =>
              onMetaChange({ ...metaData, description: e.target.value })
            }
            placeholder={autoDescription}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none text-sm resize-y"
          />
          <p className="text-xs text-gray-400 mt-1">
            Leave blank to auto-generate from Meta Title.{" "}
            {!metaData.description?.trim() && (
              <button
                type="button"
                onClick={() => onMetaChange({ ...metaData, description: autoDescription })}
                className="text-[#666141] underline hover:no-underline"
              >
                Use auto-generated
              </button>
            )}
          </p>
        </div>

        {/* Keywords */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            SEO Keywords{" "}
            <span className="text-gray-400 font-normal">
              (optional, auto-generated if empty)
            </span>
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={kwInput}
              onChange={(e) => setKwInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addKeyword();
                }
              }}
              placeholder="Add keyword and press Enter"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none text-sm"
            />
            <button
              type="button"
              onClick={addKeyword}
              className="px-4 py-2 bg-[#666141]/10 text-[#666141] rounded-lg hover:bg-[#666141]/20 transition-colors"
              aria-label="Add keyword"
            >
              <Plus size={16} />
            </button>
          </div>
          {Array.isArray(metaData.keywords) && metaData.keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {metaData.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center gap-1.5 text-xs bg-[#E9E4B5]/40 text-[#666141] px-3 py-1 rounded-full"
                >
                  {kw}
                  <button
                    type="button"
                    onClick={() => removeKeyword(kw)}
                    className="hover:text-red-600"
                    aria-label={`Remove ${kw}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Custom JSON-LD Schema */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Custom JSON-LD Schema Markup{" "}
            <span className="text-gray-400 font-normal">
              (optional — leave blank to auto-generate Product schema)
            </span>
          </label>
          <textarea
            rows={6}
            value={metaData.schemaMarkup || ""}
            onChange={(e) =>
              onMetaChange({ ...metaData, schemaMarkup: e.target.value })
            }
            placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "Product",\n  "name": "..."\n}'}
            className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:border-transparent outline-none font-mono text-xs resize-y ${
              schemaError
                ? "border-red-400 focus:ring-red-400"
                : "border-gray-300 focus:ring-[#666141]"
            }`}
          />
          {schemaError ? (
            <p className="text-xs text-red-600 mt-1">{schemaError}</p>
          ) : (
            <p className="text-xs text-gray-400 mt-1">
              Valid Product + BreadcrumbList schema is automatically added to
              every product page. Only paste JSON here if you want to override
              it.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
