const Announcement = require('../models/Announcement');

// @route GET /api/announcements
// @desc  Get recent announcements (visible to any logged-in user, shown on Home page)
const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate('postedBy', 'name role')
      .sort('-createdAt')
      .limit(10);
    res.status(200).json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route POST /api/announcements
// @desc  Super Admin posts a new announcement
const createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Please provide a title and message' });
    }
    const announcement = await Announcement.create({
      title,
      message,
      postedBy: req.user._id
    });
    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route DELETE /api/announcements/:id
// @desc  Super Admin deletes an announcement
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }
    await announcement.deleteOne();
    res.status(200).json({ message: 'Announcement removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAnnouncements, createAnnouncement, deleteAnnouncement };
