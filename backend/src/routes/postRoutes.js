const express = require('express');
const router = express.Router();
const multer = require('multer');
const postController = require('../controllers/postController');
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

router.post('/', protect, upload.single('image'), postController.createPost);
router.get('/trending', postController.getTrendingPosts);
router.get('/community/:communityId', postController.listPostsByCommunity);
router.get('/:postId', postController.getPost);
router.put('/:postId', protect, upload.single('image'), postController.updatePost);
router.delete('/:postId', protect, postController.deletePost);
router.post('/:postId/upvote', protect, postController.upvotePost);
router.post('/:postId/downvote', protect, postController.downvotePost);
router.post('/:postId/comments', protect, postController.addComment);
router.get('/:postId/comments', postController.getComments);
router.put('/comments/:commentId', protect, postController.updateComment);
router.delete('/comments/:commentId', protect, postController.deleteComment);

module.exports = router;
