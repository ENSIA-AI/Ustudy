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
router.get('/trending', protect, postController.getTrendingPosts);
router.get('/community/:communityId', protect, postController.listPostsByCommunity);
router.get('/:postId', protect, postController.getPost);
router.put('/:postId', protect, upload.single('image'), postController.updatePost);
router.delete('/:postId', protect, postController.deletePost);
router.post('/:postId/upvote', protect, postController.upvotePost);
router.post('/:postId/downvote', protect, postController.downvotePost);
router.post('/:postId/comments', protect, postController.addComment);
router.post('/:postId/report', protect, postController.reportPost);
router.get('/:postId/comments', protect, postController.getComments);
router.put('/comments/:commentId', protect, postController.updateComment);
router.delete('/comments/:commentId', protect, postController.deleteComment);
router.post('/comments/:commentId/report', protect, postController.reportComment);
router.post('/comments/:commentId/upvote', protect, postController.upvoteComment);
router.delete('/comments/reports/:reportId', protect, postController.deleteCommentReport);
router.delete('/reports/:reportId', protect, postController.deleteReport);

module.exports = router;
