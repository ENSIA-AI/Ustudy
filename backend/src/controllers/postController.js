const Post = require('../models/postModel');
const Community = require('../models/communityModel');
const supabaseService = require('../services/supabaseService');
const moderationService = require('../services/moderationService');


const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// ID validation helper
const isValidUUID = (id) => {
  const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return regex.test(id);
};

exports.createPost = async (req, res, next) => {
  try {
    const { communityId, title, textContent } = req.body;
    const image = req.file?.buffer;
    const imageFilename = req.file?.originalname;

    if (!communityId || !isValidUUID(communityId)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    if (!title || !textContent) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    if (title.length < 5 || title.length > 255) {
      return res.status(400).json({ error: 'Title must be between 5 and 255 characters' });
    }

    if (textContent.length < 10) {
      return res.status(400).json({ error: 'Content must be at least 10 characters' });
    }

    if (textContent.length > 10000) {
      return res.status(400).json({ error: 'Content must not exceed 10000 characters' });
    }

    if (image && image.length > MAX_IMAGE_SIZE) {
      return res.status(400).json({ error: 'Image size must be less than 5MB' });
    }

    if (req.file && !ALLOWED_IMAGE_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' });
    }

    const community = await Community.findById(communityId);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    // Skip membership check for now as schema doesn't fully support it yet
    // const isMember = await Community.isMember(communityId, req.user.id);
    // if (!isMember) {
    //   return res.status(403).json({ error: 'Must be a community member to post' });
    // }

    if (req.file) {
      const moderation = await supabaseService.moderateImage(req.file.buffer);
      if (moderation.isNSFW) {
        return res.status(400).json({
          error: 'Image contains inappropriate content and cannot be uploaded',
          details: 'Please upload a different image'
        });
      }
    }

    let imageUrl = null;
    if (req.file) {
      const moderationResult = await moderationService.checkImage(req.file.buffer);
      if (!moderationResult.isSafe) {
        return res.status(400).json({ error: moderationResult.reason });
      }
      imageUrl = await supabaseService.uploadFile(req.file);
    } else {
      imageUrl = supabaseService.getDefaultUrl('post');
    }

    console.log(`[DEBUG] Creating post for community ${communityId} with imageUrl: ${imageUrl}`);
    console.log(`[DEBUG] Creating post for community ${communityId} with imageUrl: ${imageUrl}`);

    const cleanTitle = await moderationService.cleanText(title.trim());
    const cleanContent = await moderationService.cleanText(textContent.trim());

    const post = await Post.create({
      communityId,
      createdBy: req.user.id,
      title: moderationService.cleanText(title),
      textContent: moderationService.cleanText(textContent),
      image: imageUrl,
      imageFilename: imageFilename || null
    });

    console.log(`[DEBUG] Post created! id: ${post.id}, image property: ${post.image}`);
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
};

exports.getPost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!postId || !isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const userVote = req.user ? await Post.getUserVote(postId, req.user.id) : null;

    res.json({
      ...post,
      userVote
    });
  } catch (err) {
    next(err);
  }
};

exports.listPostsByCommunity = async (req, res, next) => {
  try {
    const { communityId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    if (!communityId || !isValidUUID(communityId)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(communityId);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const posts = await Post.getByCommunity(communityId, limit, offset);
    res.json(posts);
  } catch (err) {
    next(err);
  }
};

exports.getTrendingPosts = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const before = req.query.before || null;
    const posts = await Post.getTrending(limit, before);
    res.json(posts);
  } catch (err) {
    next(err);
  }
};

exports.updatePost = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { title, textContent } = req.body;
    const image = req.file?.buffer;
    const imageFilename = req.file?.originalname;

    if (!postId || !isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.createdBy.id !== req.user.id) {
      return res.status(403).json({ error: 'Only post creator can update' });
    }

    if (title && (title.length < 5 || title.length > 255)) {
      return res.status(400).json({ error: 'Title must be between 5 and 255 characters' });
    }

    if (textContent && textContent.length < 10) {
      return res.status(400).json({ error: 'Content must be at least 10 characters' });
    }

    if (textContent && textContent.length > 10000) {
      return res.status(400).json({ error: 'Content must not exceed 10000 characters' });
    }

    if (image && image.length > MAX_IMAGE_SIZE) {
      return res.status(400).json({ error: 'Image size must be less than 5MB' });
    }

    if (req.file && !ALLOWED_IMAGE_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' });
    }

    if (req.file) {
      const moderation = await supabaseService.moderateImage(req.file.buffer);
      if (moderation.isNSFW) {
        return res.status(400).json({
          error: 'Image contains inappropriate content and cannot be uploaded',
          details: 'Please upload a different image'
        });
      }
    }

    let imageUrl = undefined;
    if (req.file) {
      const moderationResult = await moderationService.checkImage(req.file.buffer);
      if (!moderationResult.isSafe) {
        return res.status(400).json({ error: moderationResult.reason });
      }
      imageUrl = await supabaseService.uploadFile(req.file);
    }

    const cleanTitle = title ? await moderationService.cleanText(title.trim()) : undefined;
    const cleanContent = textContent ? await moderationService.cleanText(textContent.trim()) : undefined;

    const updated = await Post.update(postId, {
      title: title ? moderationService.cleanText(title) : undefined,
      textContent: textContent ? moderationService.cleanText(textContent) : undefined,
      image: imageUrl,
      imageFilename: imageFilename || undefined
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!postId || !isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Allow deletion by post creator OR community owner
    if (post.createdBy.id !== req.user.id && post.communityOwnerId !== req.user.id) {
      return res.status(403).json({ error: 'Only post creator or community admin can delete' });
    }

    await Post.delete(postId);
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.upvotePost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!postId || !isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const result = await Post.upvote(postId, req.user.id);

    // Fetch updated post to get new vote count
    const updatedPost = await Post.findById(postId);

    res.json({ voteStatus: result, upVotes: updatedPost.upVotes });
  } catch (err) {
    next(err);
  }
};

exports.downvotePost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!postId || !isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const result = await Post.downvote(postId, req.user.id);

    // Fetch updated post to get new vote count
    const updatedPost = await Post.findById(postId);

    res.json({ voteStatus: result, upVotes: updatedPost.upVotes });
  } catch (err) {
    next(err);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { textContent } = req.body;

    if (!postId || !isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    const cleanComment = moderationService.cleanText(textContent.trim());

    if (textContent.length > 2000) {
      return res.status(400).json({ error: 'Comment must not exceed 2000 characters' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const comment = await Post.addComment(postId, req.user.id, moderationService.cleanText(textContent));

    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
};

exports.getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    if (!postId || !isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const comments = await Post.getComments(postId, limit, offset);
    res.json(comments);
  } catch (err) {
    next(err);
  }
};

exports.updateComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { textContent } = req.body;

    if (!commentId || !isValidUUID(commentId)) {
      return res.status(400).json({ error: 'Invalid comment ID' });
    }

    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    if (textContent.length > 2000) {
      return res.status(400).json({ error: 'Comment must not exceed 2000 characters' });
    }

    const cleanComment = moderationService.cleanText(textContent.trim());

    // Check if comment exists and get owner info
    const comment = await Post.getComment(commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Only comment owner or community admin can edit
    if (comment.ownerId !== req.user.id && comment.communityOwnerId !== req.user.id) {
      return res.status(403).json({ error: 'Only comment owner or community admin can edit this comment' });
    }

    const updatedComment = await Post.updateComment(commentId, moderationService.cleanText(textContent));

    res.json(updatedComment);
  } catch (err) {
    next(err);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    if (!commentId || !isValidUUID(commentId)) {
      return res.status(400).json({ error: 'Invalid comment ID' });
    }

    // Check if comment exists and get owner/community info
    const comment = await Post.getComment(commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    // Only comment owner or community admin can delete comments
    if (comment.ownerId !== req.user.id && comment.communityOwnerId !== req.user.id) {
      return res.status(403).json({ error: 'Only comment owner or community admin can delete comments' });
    }

    await Post.deleteComment(commentId);
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    next(err);
  }
};


exports.deleteReport = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    if (!reportId || !isValidUUID(reportId)) {
      return res.status(400).json({ error: 'Invalid report ID' });
    }

    const report = await Post.getReport(reportId);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Verify ownership: Only community owner can delete reports?
    // User requested: "only the admin of that community can see it and access it and and also it can chooose to delete the report"
    if (report.community_owner !== req.user.id) {
      return res.status(403).json({ error: 'Only community admin can manage reports' });
    }

    await Post.deleteReport(reportId);
    res.json({ message: 'Report deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.reportPost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!isValidUUID(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    // Optional: Check if post exists first
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    await Post.reportPost(postId, req.user.id);
    res.status(201).json({ message: 'Post reported successfully' });
  } catch (err) {
    next(err);
  }
};

exports.reportComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    // We assume commentId is valid UUID (or check it)
    await Post.reportComment(commentId, req.user.id);
    res.status(201).json({ message: 'Comment reported successfully' });
  } catch (err) {
    next(err);
  }
};

exports.upvoteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    if (!commentId || !isValidUUID(commentId)) {
      return res.status(400).json({ error: 'Invalid comment ID' });
    }

    const comment = await Post.getComment(commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    const result = await Post.upvoteComment(commentId, req.user.id);
    const votes = await Post.getCommentVotes(commentId);

    res.json({ voteStatus: result, votes });
  } catch (err) {
    next(err);
  }
};

exports.deleteCommentReport = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    if (!reportId) {
      return res.status(400).json({ error: 'Invalid report ID' });
    }

    const report = await Post.getCommentReport(reportId);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Checking ownership
    if (report.community_owner !== req.user.id) {
      return res.status(403).json({ error: 'Only community admin can manage reports' });
    }

    await Post.deleteCommentReport(reportId);
    res.json({ message: 'Report deleted successfully' });
  } catch (err) {
    next(err);
  }
};
