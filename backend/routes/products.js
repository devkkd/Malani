import express from 'express';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const normalizeIdArray = (val) => {
  if (!val) return [];
  const arr = Array.isArray(val) ? val : [val];
  return arr.map((v) => (typeof v === 'object' && v?._id ? v._id : v)).filter(Boolean);
};

// Get all products with filters (Public)
router.get('/', async (req, res) => {
  try {
    const { technique, season, category, featured, search, limit = 50, page = 1 } = req.query;
    
    const query = { active: true };
    
    if (technique) query.technique = technique;
    if (season) {
      if (season === 'none') {
        query.$or = [{ season: { $size: 0 } }, { season: null }];
      } else {
        query.season = season;
      }
    }
    if (category) {
      if (category === 'none') {
        query.category = null;
      } else {
        query.category = category;
      }
    }
    if (featured) query.featured = featured === 'true';
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const products = await Product.find(query)
      .populate('technique', 'name slug')
      .populate('season', 'name slug')
      .populate('category', 'name slug')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ featured: -1, createdAt: -1 });

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get products by technique (Public)
router.get('/by-technique/:techniqueSlug', async (req, res) => {
  try {
    const Technique = (await import('../models/Technique.js')).default;
    const technique = await Technique.findOne({ slug: req.params.techniqueSlug });
    
    if (!technique) {
      return res.status(404).json({ success: false, message: 'Technique not found' });
    }

    const products = await Product.find({ technique: technique._id, active: true })
      .populate('technique', 'name slug')
      .populate('season', 'name slug')
      .sort({ featured: -1, createdAt: -1 });

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get products by season (Public)
router.get('/by-season/:seasonSlug', async (req, res) => {
  try {
    const Season = (await import('../models/Season.js')).default;
    const season = await Season.findOne({ slug: req.params.seasonSlug });
    
    if (!season) {
      return res.status(404).json({ success: false, message: 'Season not found' });
    }

    const products = await Product.find({ season: season._id, active: true })
      .populate('technique', 'name slug')
      .populate('season', 'name slug')
      .sort({ featured: -1, createdAt: -1 });

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single product by slug or ID (Public)
router.get('/:identifier', async (req, res) => {
  try {
    let product;
    
    // Check if identifier is a valid MongoDB ObjectId
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(req.params.identifier);
    
    if (isValidObjectId) {
      // If valid ObjectId, search by both _id and slug
      product = await Product.findOne({
        $or: [
          { slug: req.params.identifier },
          { _id: req.params.identifier }
        ],
        active: true
      })
      .populate('technique', 'name slug')
      .populate('season', 'name slug')
      .populate('category', 'name slug');
    } else {
      // If not valid ObjectId, search only by slug
      product = await Product.findOne({
        slug: req.params.identifier,
        active: true
      })
      .populate('technique', 'name slug')
      .populate('season', 'name slug')
      .populate('category', 'name slug');
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create product (Admin only)
router.post('/', protect, async (req, res) => {
  try {
    // Clean up empty/null refs so Mongoose doesn't complain
    const body = { ...req.body };
    body.technique = normalizeIdArray(body.technique);
    if (body.technique.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one technique is required' });
    }
    body.season = normalizeIdArray(body.season);
    if (!body.category) body.category = undefined;

    const product = await Product.create(body);
    const populatedProduct = await Product.findById(product._id)
      .populate('technique', 'name slug')
      .populate('season', 'name slug')
      .populate('category', 'name slug');
    
    res.status(201).json({ success: true, data: populatedProduct });
  } catch (error) {
    console.error('❌ Create product error:', error.message, error.errors);
    res.status(400).json({ 
      success: false, 
      message: error.message,
      errors: error.errors ? Object.keys(error.errors).map(key => ({
        field: key,
        message: error.errors[key].message
      })) : []
    });
  }
});

// Duplicate product (Admin only)
router.post('/:id/duplicate', protect, async (req, res) => {
  try {
    const original = await Product.findById(req.params.id).lean();
    if (!original) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const baseName = (original.name || 'Product').replace(/\s*\(Copy\s*\d+\)$/i, '').trim();
    const baseSlug = (original.slug || 'product').replace(/-copy-\d+$/, '');
    const escapedSlug = baseSlug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const existingCopies = await Product.find({
      slug: new RegExp(`^${escapedSlug}-copy-\\d+$`),
    })
      .select('slug')
      .lean();

    let maxCopy = 0;
    for (const copy of existingCopies) {
      const match = copy.slug.match(/-copy-(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxCopy) maxCopy = num;
      }
    }
    const nextNumber = maxCopy + 1;

    const { _id, createdAt, updatedAt, __v, ...rest } = original;
    const copyData = {
      ...rest,
      technique: normalizeIdArray(original.technique),
      season: normalizeIdArray(original.season),
      name: `${baseName} (Copy ${nextNumber})`,
      slug: `${baseSlug}-copy-${nextNumber}`,
    };

    const duplicated = await Product.create(copyData);
    const populatedProduct = await Product.findById(duplicated._id)
      .populate('technique', 'name slug')
      .populate('season', 'name slug')
      .populate('category', 'name slug');

    res.status(201).json({ success: true, data: populatedProduct });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Update product (Admin only)
router.put('/:id', protect, async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.technique !== undefined) {
      body.technique = normalizeIdArray(body.technique);
      if (body.technique.length === 0) {
        return res.status(400).json({ success: false, message: 'At least one technique is required' });
      }
    }
    if (body.season !== undefined) {
      body.season = normalizeIdArray(body.season);
    }
    if (!body.category) body.category = undefined;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      body,
      { new: true, runValidators: true }
    )
    .populate('technique', 'name slug')
    .populate('season', 'name slug')
    .populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Delete product (Admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
