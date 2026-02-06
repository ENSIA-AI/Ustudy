const Post = require('../models/postModel');
const Community = require('../models/communityModel');
const supabaseService = require('../services/supabaseService');
const moderationService = require('../services/moderationService');


const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];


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

    
  } catch (err) {
    next(err);
  }
};
