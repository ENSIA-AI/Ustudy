const Post = require('../models/postModel');
const Community = require('../models/communityModel');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

exports.createPost = async (req, res, next) => {
  try {
    const { communityId, title, textContent } = req.body;
    const image = req.file?.buffer;
    const imageFilename = req.file?.originalname;

    if (!communityId || isNaN(communityId)) {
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

    const isMember = await Community.isMember(communityId, req.user.id);
    if (!isMember) {
      return res.status(403).json({ error: 'Must be a community member to post' });
    }

    const post = await Post.create({
      communityId,
      createdBy: req.user.id,
      title: title.trim(),
      textContent: textContent.trim(),
      image: image || null,
      imageFilename: imageFilename || null
    });

    res.status(201).json({
      id: post.id,
      communityId: post.community_id,
      title: post.title,
      textContent: post.text_content,
      upVotes: post.up_votes,
      commentsCount: post.comments_count,
      createdAt: post.created_at
    });
  } catch (err) {
    next(err);
  }
};

exports.getPost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!postId || isNaN(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const userVote = req.user ? await Post.getUserVote(postId, req.user.id) : null;

    res.json({
      id: post.id,
      communityId: post.community_id,
      title: post.title,
      textContent: post.text_content,
      createdBy: {
        id: post.created_by,
        name: post.name,
        fullname: post.fullname,
        avatar: post.avatar
      },
      upVotes: post.up_votes,
      commentsCount: post.comments_count,
      userVote: userVote,
      createdAt: post.created_at,
      updatedAt: post.updated_at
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

    if (!communityId || isNaN(communityId)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(communityId);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const posts = await Post.getByCommunity(communityId, limit, offset);

    const result = posts.map(post => ({
      id: post.id,
      communityId: post.community_id,
      title: post.title,
      textContent: post.text_content,
      createdBy: {
        id: post.created_by,
        name: post.name,
        fullname: post.fullname,
        avatar: post.avatar
      },
      upVotes: post.up_votes,
      commentsCount: post.comments_count,
      createdAt: post.created_at
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.getTrendingPosts = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);

    const posts = await Post.getTrending(limit);

    const result = posts.map(post => ({
      id: post.id,
      communityId: post.community_id,
      communityName: post.community_name,
      title: post.title,
      textContent: post.text_content.substring(0, 200),
      createdBy: {
        id: post.created_by,
        name: post.name,
        fullname: post.fullname,
        avatar: post.avatar
      },
      upVotes: post.up_votes,
      commentsCount: post.comments_count,
      createdAt: post.created_at
    }));

    res.json(result);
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

    if (!postId || isNaN(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.created_by !== req.user.id) {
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

    const updated = await Post.update(postId, {
      title: title ? title.trim() : undefined,
      textContent: textContent ? textContent.trim() : undefined,
      image: image || undefined,
      imageFilename: imageFilename || undefined
    });

    res.json({
      id: updated.id,
      communityId: updated.community_id,
      title: updated.title,
      textContent: updated.text_content,
      upVotes: updated.up_votes,
      commentsCount: updated.comments_count,
      updatedAt: updated.updated_at
    });
  } catch (err) {
    next(err);
  }
};

exports.deletePost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!postId || isNaN(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.created_by !== req.user.id) {
      return res.status(403).json({ error: 'Only post creator can delete' });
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

    if (!postId || isNaN(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const result = await Post.upvote(postId, req.user.id);

    res.json({ voteStatus: result, upVotes: post.up_votes });
  } catch (err) {
    next(err);
  }
};

exports.downvotePost = async (req, res, next) => {
  try {
    const { postId } = req.params;

    if (!postId || isNaN(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const result = await Post.downvote(postId, req.user.id);

    res.json({ voteStatus: result, upVotes: post.up_votes });
  } catch (err) {
    next(err);
  }
};

exports.addComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { textContent } = req.body;

    if (!postId || isNaN(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    if (textContent.length > 2000) {
      return res.status(400).json({ error: 'Comment must not exceed 2000 characters' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const comment = await Post.addComment(postId, req.user.id, textContent.trim());

    res.status(201).json({
      id: comment.id,
      postId: comment.post_id,
      userId: comment.user_id,
      textContent: comment.text_content,
      createdAt: comment.created_at
    });
  } catch (err) {
    next(err);
  }
};

exports.getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    if (!postId || isNaN(postId)) {
      return res.status(400).json({ error: 'Invalid post ID' });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const comments = await Post.getComments(postId, limit, offset);

    const result = comments.map(comment => ({
      id: comment.id,
      postId: comment.post_id,
      userId: comment.user_id,
      textContent: comment.text_content,
      user: {
        id: comment.user_id,
        name: comment.name,
        fullname: comment.fullname,
        avatar: comment.avatar
      },
      createdAt: comment.created_at,
      updatedAt: comment.updated_at
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.updateComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { textContent } = req.body;

    if (!commentId || isNaN(commentId)) {
      return res.status(400).json({ error: 'Invalid comment ID' });
    }

    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    if (textContent.length > 2000) {
      return res.status(400).json({ error: 'Comment must not exceed 2000 characters' });
    }

    const comment = await Post.updateComment(commentId, textContent.trim());
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    res.json({
      id: comment.id,
      postId: comment.post_id,
      textContent: comment.text_content,
      updatedAt: comment.updated_at
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteComment = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    if (!commentId || isNaN(commentId)) {
      return res.status(400).json({ error: 'Invalid comment ID' });
    }

    const deleted = await Post.deleteComment(commentId);
    if (!deleted) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    next(err);
  }
};
