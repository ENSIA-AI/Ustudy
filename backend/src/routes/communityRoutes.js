const express = require('express');
const router = express.Router();
const multer = require('multer');
const communityController = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

router.post('/', protect, upload.single('image'), communityController.createCommunity);
router.get('/', protect, communityController.listCommunities);
router.get('/check-name/:name', communityController.checkNameExists);
router.get('/:id', protect, communityController.getCommunity);
router.put('/:id', protect, upload.single('image'), communityController.updateCommunity);
router.delete('/:id', protect, communityController.deleteCommunity);
router.post('/:id/join', protect, communityController.joinCommunity);
router.post('/:id/leave', protect, communityController.leaveCommunity);
router.get('/:id/reports', protect, communityController.getCommunityReports);
router.get('/:id/members', protect, communityController.getCommunityMembers);

module.exports = router;
