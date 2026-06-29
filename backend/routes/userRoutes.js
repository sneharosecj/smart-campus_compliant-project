const express = require('express');
const router = express.Router();
const {
  getUsers,
  createAdmin,
  updateUser,
  deleteUser,
  getMyCategoryStudents
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my-students', protect, authorize('admin'), getMyCategoryStudents);
router.get('/', protect, authorize('superadmin'), getUsers);
router.post('/', protect, authorize('superadmin'), createAdmin);
router.put('/:id', protect, authorize('superadmin'), updateUser);
router.delete('/:id', protect, authorize('superadmin'), deleteUser);

module.exports = router;
