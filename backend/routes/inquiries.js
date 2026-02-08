import express from 'express';
import Inquiry from '../models/Inquiry.js';

const router = express.Router();

// Create new inquiry
router.post('/', async (req, res) => {
  try {
    const inquiry = await Inquiry.create(req.body);
    
    res.status(201).json({ 
      success: true, 
      message: 'Inquiry submitted successfully',
      data: inquiry 
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get all inquiries (for admin)
router.get('/', async (req, res) => {
  try {
    const { status, inquiryType, limit = 50, page = 1, search } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (inquiryType) query.inquiryType = inquiryType;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const inquiries = await Inquiry.find(query)
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Inquiry.countDocuments(query);

    res.json({
      success: true,
      data: inquiries,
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

// Get single inquiry
router.get('/:id', async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    res.json({ success: true, data: inquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update inquiry status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, priority, adminNotes } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
    
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    res.json({ success: true, data: inquiry });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Delete inquiry
router.delete('/:id', async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found' });
    }

    res.json({ success: true, message: 'Inquiry deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Export to CSV
router.get('/export/csv', async (req, res) => {
  try {
    const { status, inquiryType } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (inquiryType) query.inquiryType = inquiryType;

    const inquiries = await Inquiry.find(query).sort({ createdAt: -1 });

    // CSV Headers
    let csv = 'ID,Name,Email,Phone,Company,Country,City,Inquiry Type,Message,Status,Priority,Date,Admin Notes\n';

    // CSV Rows
    inquiries.forEach(inquiry => {
      csv += `"${inquiry._id}",`;
      csv += `"${inquiry.name || ''}",`;
      csv += `"${inquiry.email || ''}",`;
      csv += `"${inquiry.phone || ''}",`;
      csv += `"${inquiry.company || ''}",`;
      csv += `"${inquiry.country || ''}",`;
      csv += `"${inquiry.city || ''}",`;
      csv += `"${inquiry.inquiryType || ''}",`;
      csv += `"${(inquiry.message || '').replace(/"/g, '""')}",`;
      csv += `"${inquiry.status || ''}",`;
      csv += `"${inquiry.priority || ''}",`;
      csv += `"${new Date(inquiry.createdAt).toLocaleString()}",`;
      csv += `"${(inquiry.adminNotes || '').replace(/"/g, '""')}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=inquiries-${Date.now()}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const total = await Inquiry.countDocuments();
    const newInquiries = await Inquiry.countDocuments({ status: 'new' });
    const inProgress = await Inquiry.countDocuments({ status: 'in-progress' });
    const completed = await Inquiry.countDocuments({ status: 'completed' });
    const cancelled = await Inquiry.countDocuments({ status: 'cancelled' });

    res.json({
      success: true,
      data: {
        total,
        new: newInquiries,
        inProgress,
        completed,
        cancelled
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
