const express = require('express');
const router = express.Router();
const {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement
} = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getAnnouncements);
router.post('/', protect, authorize('superadmin'), createAnnouncement);
router.delete('/:id', protect, authorize('superadmin'), deleteAnnouncement);

module.exports = router;
