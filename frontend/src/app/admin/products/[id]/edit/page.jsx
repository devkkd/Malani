"use client";
import { useState, useEffect, use, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Plus, X, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import ImageUpload from '@/components/admin/ImageUpload';
import RichTextEditor from '@/components/admin/RichTextEditor';
import ProductSeoSection from '@/components/admin/ProductSeoSection';

export default function EditProductPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [product, setProduct] = useState(null);
  const [techniques, setTechniques] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [techniqueDropdownOpen, setTechniqueDropdownOpen] = useState(false);
  const techniqueDropdownRef = useRef(null);
  const [seasonDropdownOpen, setSeasonDropdownOpen] = useState(false);
  const seasonDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (techniqueDropdownRef.current && !techniqueDropdownRef.current.contains(e.target)) {
        setTechniqueDropdownOpen(false);
      }
      if (seasonDropdownRef.current && !seasonDropdownRef.current.contains(e.target)) {
        setSeasonDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [productRes, techRes, seasonRes, catRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${id}`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/techniques`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/seasons`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`, { headers })
      ]);

      const [productData, techData, seasonData, catData] = await Promise.all([
        productRes.json(),
        techRes.json(),
        seasonRes.json(),
        catRes.json()
      ]);

      if (productData.success && productData.data) {
        const p = productData.data;
        setProduct({
          name: p.name || '',
          slug: p.slug || '',
          modelNumber: p.modelNumber || '',
          brandName: p.brandName || 'Malani Impex Inc',
          technique: Array.isArray(p.technique)
            ? p.technique.map(t => t?._id || t).filter(Boolean)
            : (p.technique ? [p.technique?._id || p.technique] : []),
          season: Array.isArray(p.season)
            ? p.season.map(s => s?._id || s).filter(Boolean)
            : (p.season ? [p.season?._id || p.season] : []),
          category: p.category?._id || p.category || '',
          description: p.description || '',
          images: p.images && p.images.length > 0
            ? p.images.map(img => ({
              url: img.url || '',
              alt: img.alt || '',
              isPrimary: Boolean(img.isPrimary)
            }))
            : [{ url: '', alt: '', isPrimary: true }],
          pricingTiers: p.pricingTiers && p.pricingTiers.length > 0
            ? p.pricingTiers.map(tier => ({
              minQuantity: tier.minQuantity ?? 0,
              maxQuantity: tier.maxQuantity ?? 0,
              pricePerUnit: tier.pricePerUnit ?? 0,
              label: tier.label || ''
            }))
            : [{ minQuantity: 100, maxQuantity: 299, pricePerUnit: 0, label: '' }],
          sizes: p.sizes && p.sizes.length > 0
            ? p.sizes.map(s => ({
              size: s.size || '',
              dimensions: s.dimensions || '',
              available: s.available ?? true
            }))
            : [{ size: '', dimensions: '', available: true }],
          specifications: {
            material: p.specifications?.material || '',
            fabric: p.specifications?.fabric || '',
            pattern: p.specifications?.pattern || '',
            style: p.specifications?.style || '',
            shape: p.specifications?.shape || '',
            use: p.specifications?.use || '',
            closureType: p.specifications?.closureType || '',
            colorTechnique: p.specifications?.colorTechnique || '',
            placeOfOrigin: p.specifications?.placeOfOrigin || 'India'
          },
          features: p.features && p.features.length > 0 ? p.features : [''],
          customization: {
            available: p.customization?.available ?? true,
            options: p.customization?.options && p.customization.options.length > 0
              ? p.customization.options
              : [''],
            bulkOrdersWithDesign: p.customization?.bulkOrdersWithDesign ?? false
          },
          oemService: p.oemService || 'Available',
          craftDetails: {
            process: p.craftDetails?.process || '',
            technique: p.craftDetails?.technique || '',
            timeToCreate: p.craftDetails?.timeToCreate || '',
            artisanInfo: p.craftDetails?.artisanInfo || ''
          },
          inStock: p.inStock ?? true,
          featured: p.featured ?? false,
          active: p.active ?? true,
          metaData: {
            title: p.metaData?.title || '',
            description: p.metaData?.description || '',
            keywords: Array.isArray(p.metaData?.keywords) ? p.metaData.keywords : [],
            schemaMarkup: p.metaData?.schemaMarkup || ''
          }
        });
      }
      if (techData.success) setTechniques(techData.data);
      if (seasonData.success) setSeasons(seasonData.data);
      if (catData.success) setCategories(catData.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (name) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product.technique || product.technique.length === 0) {
      toast.error('Please select at least one technique');
      return;
    }
    if (product.metaData?.schemaMarkup?.trim()) {
      try {
        const parsed = JSON.parse(product.metaData.schemaMarkup);
        if (!parsed || typeof parsed !== 'object') {
          toast.error('Custom JSON-LD schema must be a valid JSON object');
          return;
        }
      } catch {
        toast.error('Invalid JSON in Custom Schema Markup');
        return;
      }
    }
    setSaving(true);

    try {
      const token = localStorage.getItem('adminToken');
      const submitData = {
        ...product,
        season: product.season || [],
        category: product.category || null,
        images: product.images.filter(img => img.url && img.url.trim()),
        sizes: product.sizes.filter(s => s.size && s.size.trim()),
        pricingTiers: product.pricingTiers.filter(
          t => t.minQuantity !== '' && !Number.isNaN(Number(t.minQuantity))
        ),
        features: product.features.filter(f => f && f.trim()),
        customization: {
          ...product.customization,
          options: product.customization.options.filter(o => o && o.trim())
        },
        metaData: {
          title: product.metaData?.title?.trim() || '',
          description: product.metaData?.description?.trim() || '',
          keywords: (product.metaData?.keywords || []).map(k => k.trim()).filter(Boolean),
          schemaMarkup: product.metaData?.schemaMarkup?.trim() || ''
        }
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submitData)
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Product updated successfully!');
        router.push(`/admin/products/${id}`);
      } else {
        toast.error(data.message || 'Failed to update product');
      }
    } catch (error) {
      toast.error('Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setProduct(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSpecChange = (field, value) => {
    setProduct(prev => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [field]: value
      }
    }));
  };

  const handleCraftChange = (field, value) => {
    setProduct(prev => ({
      ...prev,
      craftDetails: {
        ...prev.craftDetails,
        [field]: value
      }
    }));
  };

  const addImage = () => {
    setProduct(prev => ({
      ...prev,
      images: [...prev.images, { url: '', alt: '', isPrimary: false }]
    }));
  };

  const removeImage = (index) => {
    setProduct(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const addPricingTier = () => {
    setProduct(prev => ({
      ...prev,
      pricingTiers: [...prev.pricingTiers, { minQuantity: 0, maxQuantity: 0, pricePerUnit: 0, label: '' }]
    }));
  };

  const removePricingTier = (index) => {
    setProduct(prev => ({
      ...prev,
      pricingTiers: prev.pricingTiers.filter((_, i) => i !== index)
    }));
  };

  const addSize = () => {
    setProduct(prev => ({
      ...prev,
      sizes: [...prev.sizes, { size: '', dimensions: '', available: true }]
    }));
  };

  const removeSize = (index) => {
    setProduct(prev => ({
      ...prev,
      sizes: prev.sizes.filter((_, i) => i !== index)
    }));
  };

  const addFeature = () => {
    setProduct(prev => ({
      ...prev,
      features: [...prev.features, '']
    }));
  };

  const removeFeature = (index) => {
    setProduct(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const addCustomizationOption = () => {
    setProduct(prev => ({
      ...prev,
      customization: {
        ...prev.customization,
        options: [...prev.customization.options, '']
      }
    }));
  };

  const removeCustomizationOption = (index) => {
    setProduct(prev => ({
      ...prev,
      customization: {
        ...prev.customization,
        options: prev.customization.options.filter((_, i) => i !== index)
      }
    }));
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#666141] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Product not found</p>
        <Link href="/admin/products" className="text-[#666141] hover:underline mt-4 inline-block">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href={`/admin/products/${id}`}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-normal text-[#666141]">Edit Product</h1>
            <p className="text-gray-600 text-sm mt-1">Update product information</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-4xl">
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={product.name}
                  onChange={(e) => setProduct(prev => ({
                    ...prev,
                    name: e.target.value,
                    slug: generateSlug(e.target.value)
                  }))}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slug *
                </label>
                <input
                  type="text"
                  value={product.slug}
                  onChange={(e) => handleChange('slug', e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., hand-block-printed-cotton-cushion-cover"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Model Number
                </label>
                <input
                  type="text"
                  value={product.modelNumber}
                  onChange={(e) => handleChange('modelNumber', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={product.brandName}
                  onChange={(e) => handleChange('brandName', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                />
              </div>

              <div ref={techniqueDropdownRef} className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Techniques * (Mandatory)
                </label>
                <button
                  type="button"
                  onClick={() => setTechniqueDropdownOpen((prev) => !prev)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none bg-white flex items-center justify-between text-left"
                >
                  <span className={`truncate ${!product.technique || product.technique.length === 0 ? 'text-gray-700' : 'text-gray-900'}`}>
                    {!product.technique || product.technique.length === 0
                      ? 'Select Techniques'
                      : techniques
                          .filter((t) => product.technique.includes(t._id))
                          .map((t) => t.name)
                          .join(', ')}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 ml-2 transition-transform ${techniqueDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {techniqueDropdownOpen && (
                  <div className="absolute z-30 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto p-1">
                    {techniques.length === 0 ? (
                      <div className="px-3 py-2 text-gray-500">No techniques available</div>
                    ) : (
                      techniques.map((tech) => {
                        const isChecked = (product.technique || []).includes(tech._id);
                        return (
                          <label
                            key={tech._id}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-gray-800 hover:bg-gray-100 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const current = product.technique || [];
                                const updated = isChecked
                                  ? current.filter((tid) => tid !== tech._id)
                                  : [...current, tech._id];
                                handleChange('technique', updated);
                              }}
                              className="w-4 h-4 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                            />
                            <span className="truncate">{tech.name}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div ref={seasonDropdownRef} className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Season (Optional)
                </label>
                <button
                  type="button"
                  onClick={() => setSeasonDropdownOpen((prev) => !prev)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none bg-white flex items-center justify-between text-left"
                >
                  <span className={`truncate ${!product.season || product.season.length === 0 ? 'text-gray-700' : 'text-gray-900'}`}>
                    {!product.season || product.season.length === 0
                      ? 'Select season'
                      : seasons
                          .filter((s) => product.season.includes(s._id))
                          .map((s) => s.name)
                          .join(', ')}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 ml-2 transition-transform ${seasonDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {seasonDropdownOpen && (
                  <div className="absolute z-30 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto p-1">
                    {seasons.length === 0 ? (
                      <div className="px-3 py-2 text-gray-500">No seasons available</div>
                    ) : (
                      seasons.map((season) => {
                        const isChecked = (product.season || []).includes(season._id);
                        return (
                          <label
                            key={season._id}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-gray-800 hover:bg-gray-100 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {
                                const current = product.season || [];
                                const updated = isChecked
                                  ? current.filter((sid) => sid !== season._id)
                                  : [...current, season._id];
                                handleChange('season', updated);
                              }}
                              className="w-4 h-4 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                            />
                            <span className="truncate">{season.name}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category (Optional)
                </label>
                <select
                  value={product.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                >
                  <option value="">No Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <RichTextEditor
                  value={product.description}
                  onChange={(val) => handleChange('description', val)}
                  placeholder="Detailed product description..."
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Product Images</h2>
              <button
                type="button"
                onClick={addImage}
                className="flex items-center gap-2 text-sm text-[#666141] hover:text-[#555135]"
              >
                <Plus size={16} />
                Add Image
              </button>
            </div>

            {product.images.map((image, index) => (
              <div key={index} className="mb-6 last:mb-0 p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-700">
                    Image {index + 1} {image.isPrimary && <span className="text-[#666141]">(Primary)</span>}
                  </h3>
                  {product.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X size={20} />
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <ImageUpload
                    key={`${index}-${image.url}`}
                    existingUrl={image.url}
                    onUploadComplete={(url) => {
                      const newImages = [...product.images];
                      newImages[index].url = url;
                      setProduct({ ...product, images: newImages });
                    }}
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alt Text
                    </label>
                    <input
                      type="text"
                      value={image.alt}
                      onChange={(e) => {
                        const newImages = [...product.images];
                        newImages[index].alt = e.target.value;
                        setProduct({ ...product, images: newImages });
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                      placeholder="Describe the image for accessibility"
                    />
                  </div>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={image.isPrimary}
                      onChange={(e) => {
                        const newImages = product.images.map((img, i) => ({
                          ...img,
                          isPrimary: i === index ? e.target.checked : false
                        }));
                        setProduct({ ...product, images: newImages });
                      }}
                      className="w-4 h-4 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                    />
                    <span className="text-sm text-gray-700">Set as Primary Image</span>
                  </label>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Tiers */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">B2B Pricing Tiers</h2>
              <button
                type="button"
                onClick={addPricingTier}
                className="flex items-center gap-2 text-sm text-[#666141] hover:text-[#555135]"
              >
                <Plus size={16} />
                Add Tier
              </button>
            </div>

            {product.pricingTiers.map((tier, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4 last:mb-0 p-4 border border-gray-200 rounded-lg">
                <input
                  type="number"
                  value={tier.minQuantity}
                  onChange={(e) => {
                    const newTiers = [...product.pricingTiers];
                    newTiers[index].minQuantity = parseInt(e.target.value) || 0;
                    setProduct({ ...product, pricingTiers: newTiers });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="Min Qty"
                />
                <input
                  type="number"
                  value={tier.maxQuantity}
                  onChange={(e) => {
                    const newTiers = [...product.pricingTiers];
                    newTiers[index].maxQuantity = parseInt(e.target.value) || 0;
                    setProduct({ ...product, pricingTiers: newTiers });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="Max Qty"
                />
                <input
                  type="number"
                  value={tier.pricePerUnit}
                  onChange={(e) => {
                    const newTiers = [...product.pricingTiers];
                    newTiers[index].pricePerUnit = parseFloat(e.target.value) || 0;
                    setProduct({ ...product, pricingTiers: newTiers });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="Price/Unit"
                />
                <input
                  type="text"
                  value={tier.label}
                  onChange={(e) => {
                    const newTiers = [...product.pricingTiers];
                    newTiers[index].label = e.target.value;
                    setProduct({ ...product, pricingTiers: newTiers });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="Label"
                />
                {product.pricingTiers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePricingTier(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Sizes */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Available Sizes</h2>
              <button
                type="button"
                onClick={addSize}
                className="flex items-center gap-2 text-sm text-[#666141] hover:text-[#555135]"
              >
                <Plus size={16} />
                Add Size
              </button>
            </div>

            {product.sizes.map((size, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 last:mb-0 p-4 border border-gray-200 rounded-lg">
                <input
                  type="text"
                  value={size.size}
                  onChange={(e) => {
                    const newSizes = [...product.sizes];
                    newSizes[index].size = e.target.value;
                    setProduct({ ...product, sizes: newSizes });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder='e.g., 12" x 12"'
                />
                <input
                  type="text"
                  value={size.dimensions}
                  onChange={(e) => {
                    const newSizes = [...product.sizes];
                    newSizes[index].dimensions = e.target.value;
                    setProduct({ ...product, sizes: newSizes });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="30cm x 30cm"
                />
                <label className="flex items-center gap-2 px-4">
                  <input
                    type="checkbox"
                    checked={size.available}
                    onChange={(e) => {
                      const newSizes = [...product.sizes];
                      newSizes[index].available = e.target.checked;
                      setProduct({ ...product, sizes: newSizes });
                    }}
                    className="w-4 h-4 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                  />
                  <span className="text-sm text-gray-700">Available</span>
                </label>
                {product.sizes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSize(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Specifications */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Product Specifications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Material</label>
                <input
                  type="text"
                  value={product.specifications.material}
                  onChange={(e) => handleSpecChange('material', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Cotton"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fabric</label>
                <input
                  type="text"
                  value={product.specifications.fabric}
                  onChange={(e) => handleSpecChange('fabric', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., 100% Cotton"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pattern</label>
                <input
                  type="text"
                  value={product.specifications.pattern}
                  onChange={(e) => handleSpecChange('pattern', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Floral, Geometric"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Style</label>
                <input
                  type="text"
                  value={product.specifications.style}
                  onChange={(e) => handleSpecChange('style', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Traditional, Modern"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Shape</label>
                <input
                  type="text"
                  value={product.specifications.shape}
                  onChange={(e) => handleSpecChange('shape', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Square, Rectangle"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Use</label>
                <input
                  type="text"
                  value={product.specifications.use}
                  onChange={(e) => handleSpecChange('use', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Home Decoration"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Closure Type</label>
                <input
                  type="text"
                  value={product.specifications.closureType}
                  onChange={(e) => handleSpecChange('closureType', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Zipper, Button"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color Technique</label>
                <input
                  type="text"
                  value={product.specifications.colorTechnique}
                  onChange={(e) => handleSpecChange('colorTechnique', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Natural Dyes"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Place of Origin</label>
                <input
                  type="text"
                  value={product.specifications.placeOfOrigin}
                  onChange={(e) => handleSpecChange('placeOfOrigin', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Product Features</h2>
              <button
                type="button"
                onClick={addFeature}
                className="flex items-center gap-2 text-sm text-[#666141] hover:text-[#555135]"
              >
                <Plus size={16} />
                Add Feature
              </button>
            </div>

            {product.features.map((feature, index) => (
              <div key={index} className="flex gap-2 mb-3 last:mb-0">
                <input
                  type="text"
                  value={feature}
                  onChange={(e) => {
                    const newFeatures = [...product.features];
                    newFeatures[index] = e.target.value;
                    setProduct({ ...product, features: newFeatures });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Eco-friendly, Handmade"
                />
                {product.features.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeFeature(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Customization Options */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Customization Options</h2>
            <div className="space-y-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={product.customization.available}
                  onChange={(e) => setProduct(prev => ({
                    ...prev,
                    customization: { ...prev.customization, available: e.target.checked }
                  }))}
                  className="w-4 h-4 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                />
                <span className="text-sm text-gray-700">Customization Available</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={product.customization.bulkOrdersWithDesign}
                  onChange={(e) => setProduct(prev => ({
                    ...prev,
                    customization: { ...prev.customization, bulkOrdersWithDesign: e.target.checked }
                  }))}
                  className="w-4 h-4 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                />
                <span className="text-sm text-gray-700">Bulk Orders with Custom Design</span>
              </label>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Customization Options</label>
                  <button
                    type="button"
                    onClick={addCustomizationOption}
                    className="text-sm text-[#666141] hover:text-[#555135]"
                  >
                    <Plus size={16} className="inline" /> Add Option
                  </button>
                </div>

                {product.customization.options.map((option, index) => (
                  <div key={index} className="flex gap-2 mb-2 last:mb-0">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...product.customization.options];
                        newOptions[index] = e.target.value;
                        setProduct(prev => ({
                          ...prev,
                          customization: { ...prev.customization, options: newOptions }
                        }));
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                      placeholder="e.g., Custom Size, Custom Color"
                    />
                    {product.customization.options.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCustomizationOption(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X size={20} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Craft Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Craft Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Process</label>
                <input
                  type="text"
                  value={product.craftDetails.process}
                  onChange={(e) => handleCraftChange('process', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Hand Block Printing"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Technique</label>
                <input
                  type="text"
                  value={product.craftDetails.technique}
                  onChange={(e) => handleCraftChange('technique', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Traditional Wooden Blocks"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time to Create</label>
                <input
                  type="text"
                  value={product.craftDetails.timeToCreate}
                  onChange={(e) => handleCraftChange('timeToCreate', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., 2-3 days"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Artisan Info</label>
                <input
                  type="text"
                  value={product.craftDetails.artisanInfo}
                  onChange={(e) => handleCraftChange('artisanInfo', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                  placeholder="e.g., Made by skilled artisans"
                />
              </div>
            </div>
          </div>

          {/* OEM Service & Status */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Additional Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">OEM Service</label>
                <select
                  value={product.oemService}
                  onChange={(e) => handleChange('oemService', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#666141] focus:border-transparent outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Not Available">Not Available</option>
                  <option value="Customizable">Customizable</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={product.inStock}
                    onChange={(e) => handleChange('inStock', e.target.checked)}
                    className="w-5 h-5 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                  />
                  <span className="text-sm font-medium text-gray-700">In Stock</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={product.featured}
                    onChange={(e) => handleChange('featured', e.target.checked)}
                    className="w-5 h-5 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                  />
                  <span className="text-sm font-medium text-gray-700">Featured</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={product.active}
                    onChange={(e) => handleChange('active', e.target.checked)}
                    className="w-5 h-5 text-[#666141] border-gray-300 rounded focus:ring-[#666141]"
                  />
                  <span className="text-sm font-medium text-gray-700">Active</span>
                </label>
              </div>
            </div>
          </div>

          {/* SEO, Meta & Schema */}
          <ProductSeoSection
            productData={product}
            techniques={techniques}
            categories={categories}
            onMetaChange={(metaData) => setProduct(prev => ({ ...prev, metaData }))}
          />

          {/* Actions */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-[#666141] text-white rounded-lg hover:bg-[#535036] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Save Changes
                </>
              )}
            </button>
            <Link
              href={`/admin/products/${id}`}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
