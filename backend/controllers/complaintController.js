const Complaint = require('../models/Complaint');

// @route POST /api/complaints
// @desc  Student submits a new complaint
const createComplaint = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    const complaint = await Complaint.create({
      title,
      description,
      category,
      student: req.user._id
    });

    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/complaints
// @desc  Get complaints based on role:
//        student -> only their own
//        admin -> only complaints in their assigned category
//        superadmin -> all complaints (optionally filtered by ?category= or ?status=)
const getComplaints = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'admin') {
      filter.category = req.user.category;
    } else if (req.user.role === 'superadmin') {
      if (req.query.category) filter.category = req.query.category;
    }

    if (req.query.status) filter.status = req.query.status;

    const complaints = await Complaint.find(filter)
      .populate('category', 'name')
      .populate('student', 'name email')
      .sort('-createdAt');

    res.status(200).json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/complaints/:id
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('category', 'name')
      .populate('student', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Access control: students only see their own; admins only their category
    if (req.user.role === 'student' && String(complaint.student._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to view this complaint' });
    }
    if (req.user.role === 'admin' && String(complaint.category._id) !== String(req.user.category)) {
      return res.status(403).json({ message: 'Not authorized to view this complaint' });
    }

    res.status(200).json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route PUT /api/complaints/:id
// @desc  Student edits own complaint (only while Pending) OR
//        Admin/Superadmin updates status & remarks
const updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (req.user.role === 'student') {
      if (String(complaint.student) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (complaint.status !== 'Pending') {
        return res.status(400).json({ message: 'Cannot edit a complaint that is already being processed' });
      }
      complaint.title = req.body.title || complaint.title;
      complaint.description = req.body.description || complaint.description;
      complaint.category = req.body.category || complaint.category;
    }

    if (req.user.role === 'admin') {
      if (String(complaint.category) !== String(req.user.category)) {
        return res.status(403).json({ message: 'Not authorized to update this complaint' });
      }
      complaint.status = req.body.status || complaint.status;
      complaint.adminRemarks = req.body.adminRemarks ?? complaint.adminRemarks;
    }

    if (req.user.role === 'superadmin') {
      complaint.status = req.body.status || complaint.status;
      complaint.adminRemarks = req.body.adminRemarks ?? complaint.adminRemarks;
      complaint.category = req.body.category || complaint.category;
    }

    const updated = await complaint.save();
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/complaints/:id
// @desc  Student deletes own complaint (only while Pending) OR admin/superadmin deletes any
const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (req.user.role === 'student') {
      if (String(complaint.student) !== String(req.user._id)) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (complaint.status !== 'Pending') {
        return res.status(400).json({ message: 'Cannot delete a complaint that is already being processed' });
      }
    }

    if (req.user.role === 'admin' && String(complaint.category) !== String(req.user.category)) {
      return res.status(403).json({ message: 'Not authorized to delete this complaint' });
    }

    await complaint.deleteOne();
    res.status(200).json({ message: 'Complaint removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/complaints/stats
// @desc  Simple dashboard counters, scoped by role:
//        student -> counts for their own complaints
//        admin -> counts for their category
//        superadmin -> system-wide counts + per-category breakdown
const getStats = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'student') filter.student = req.user._id;
    if (req.user.role === 'admin') filter.category = req.user.category;

    const total = await Complaint.countDocuments(filter);
    const pending = await Complaint.countDocuments({ ...filter, status: 'Pending' });
    const inProgress = await Complaint.countDocuments({ ...filter, status: 'In Progress' });
    const resolved = await Complaint.countDocuments({ ...filter, status: 'Resolved' });
    const rejected = await Complaint.countDocuments({ ...filter, status: 'Rejected' });

    let byCategory = [];
    if (req.user.role === 'superadmin') {
      byCategory = await Complaint.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'category' } },
        { $unwind: '$category' },
        { $project: { _id: 0, category: '$category.name', count: 1 } },
        { $sort: { category: 1 } }
      ]);
    }

    res.status(200).json({ total, pending, inProgress, resolved, rejected, byCategory });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  getStats
};
