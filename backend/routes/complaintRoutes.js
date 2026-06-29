const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  getStats
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, getStats);

router.route('/')
  .get(protect, getComplaints)
  .post(protect, authorize('student'), createComplaint);

router.route('/:id')
  .get(protect, getComplaintById)
  .put(protect, updateComplaint)
  .delete(protect, deleteComplaint);

module.exports = router;
