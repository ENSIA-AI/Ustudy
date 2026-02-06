const Community = require('../models/communityModel');
const supabaseService = require('../services/supabaseService');
const moderationService = require('../services/moderationService');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];


const isValidUUID = (id) => {
  const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return regex.test(id);
};

exports.createCommunity = async (req, res, next) => {
  try {
    const { name, description, interests, rules } = req.body;
    const image = req.file?.buffer; 
    const imageFilename = req.file?.originalname;

    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' });
    }

    if (name.length < 3 || name.length > 50) {
      return res.status(400).json({ error: 'Name must be between 3 and 50 characters' });
    }

    if (/\s/.test(name) || name.includes('#')) {
      return res.status(400).json({ error: 'Name cannot contain spaces or #' });
    }

    if (moderationService.isProfane(name)) {
      return res.status(400).json({ error: 'Community name contains inappropriate language' });
    }

    if (moderationService.isProfane(description)) {
      return res.status(400).json({ error: 'Community description contains inappropriate language' });
    }

    if (description.length < 10 || description.length > 500) {
      return res.status(400).json({ error: 'Description must be between 10 and 500 characters' });
    }

    if (image && image.length > MAX_IMAGE_SIZE) {
      return res.status(400).json({ error: 'Image size must be less than 5MB' });
    }

    if (req.file && !ALLOWED_IMAGE_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' });
    }

    if (req.file) {
      const moderationResult = await moderationService.checkImage(req.file.buffer);
      if (!moderationResult.isSafe) {
        return res.status(400).json({ error: moderationResult.reason });
      }
    }

    const existing = await Community.findByName(name);
    if (existing) {
      return res.status(409).json({ error: 'Community name already exists' });
    }

    
    if (typeof rules === 'string' && rules.length > 500) {
      return res.status(400).json({ error: 'Community rules must be less than 500 characters' });
    }

    
    
    const Post = require('../models/postModel');
    const postReports = await Post.getReportsByCommunity(id, limit, offset);

    
    
    
    const commentReports = await Post.getCommentReportsByCommunity(id, limit, offset);

    const allReports = [...postReports, ...commentReports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(allReports);
  } catch (err) {
    next(err);
  }
};
