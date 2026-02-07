const Community = require('../models/communityModel');
const supabaseService = require('../services/supabaseService');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// ID validation helper
const isValidUUID = (id) => {
  const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return regex.test(id);
};

exports.createCommunity = async (req, res, next) => {
  try {
    const { name, description, interests, rules } = req.body;
    const image = req.file?.buffer; // Binary data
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

    if (description.length < 10 || description.length > 500) {
      return res.status(400).json({ error: 'Description must be between 10 and 500 characters' });
    }

    if (image && image.length > MAX_IMAGE_SIZE) {
      return res.status(400).json({ error: 'Image size must be less than 5MB' });
    }

    if (req.file && !ALLOWED_IMAGE_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' });
    }

    const existing = await Community.findByName(name);
    if (existing) {
      return res.status(409).json({ error: 'Community name already exists' });
    }

    // Parse interests if it's a JSON string (FormData behavior)
    let parsedInterests = interests;
    if (typeof interests === 'string') {
      try {
        parsedInterests = JSON.parse(interests);
      } catch (e) {
        // If not JSON, treat as single string or leave as is
        parsedInterests = [interests];
      }
    }

    const validatedInterests = parsedInterests && Array.isArray(parsedInterests)
      ? parsedInterests.filter(i => typeof i === 'string' && i.trim().length > 0).slice(0, 20)
      : [];

    let imageUrl = null;
    if (req.file) {
      imageUrl = await supabaseService.uploadFile(req.file);
    } else {
      imageUrl = supabaseService.getDefaultUrl('community');
    }

    const community = await Community.create({
      name: name.trim(),
      description: description.trim(),
      image: imageUrl,
      imageFilename: imageFilename || null,
      createdBy: req.user.id,
      interests: validatedInterests,
      rules: rules
    });

    res.status(201).json(community);
  } catch (err) {
    next(err);
  }
};

exports.getCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const isMember = req.user ? await Community.isMember(id, req.user.id) : false;

    res.json({
      ...community,
      isMember
    });
  } catch (err) {
    next(err);
  }
};

exports.listCommunities = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);
    const { search } = req.query;
    console.log(`[DEBUG] listCommunities search: "${search}", limit: ${limit}, offset: ${offset}`);

    const communities = await Community.getAll(limit, offset, search);
    console.log(`[DEBUG] listCommunities found: ${communities.length} communities`);

    res.json(communities);
  } catch (err) {
    next(err);
  }
};

exports.updateCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { description, interests, rules } = req.body;
    const image = req.file?.buffer;
    const imageFilename = req.file?.originalname;

    if (!isValidUUID(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.createdBy !== req.user.id) {
      return res.status(403).json({ error: 'Only community creator can update' });
    }

    if (description && (description.length < 10 || description.length > 500)) {
      return res.status(400).json({ error: 'Description must be between 10 and 500 characters' });
    }

    if (image && image.length > MAX_IMAGE_SIZE) {
      return res.status(400).json({ error: 'Image size must be less than 5MB' });
    }

    if (req.file && !ALLOWED_IMAGE_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Only JPEG, PNG, WebP, and GIF images are allowed' });
    }

    // Upload new image if provided
    let imageUrl = undefined;
    if (req.file) {
      imageUrl = await supabaseService.uploadFile(req.file);
      // Optional: Delete old image if it wasn't a default one
      if (community.image && !community.image.includes('default')) {
        await supabaseService.deleteFile(community.image);
      }
    }

    // Parse interests
    let parsedInterests = interests;
    if (typeof interests === 'string') {
      try {
        parsedInterests = JSON.parse(interests);
      } catch (e) {
        parsedInterests = [interests];
      }
    }

    const validatedInterests = parsedInterests && Array.isArray(parsedInterests)
      ? parsedInterests.filter(i => typeof i === 'string' && i.trim().length > 0).slice(0, 20)
      : undefined;

    const updated = await Community.update(id, {
      description: description || undefined,
      image: imageUrl,
      imageFilename: imageFilename || undefined,
      interests: validatedInterests,
      rules: rules
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.deleteCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.createdBy !== req.user.id) {
      return res.status(403).json({ error: 'Only community creator can delete' });
    }

    await Community.delete(id);
    res.json({ message: 'Community deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.joinCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    // Supabase schema doesn't track membership well yet, but we'll try
    const alreadyMember = await Community.isMember(id, req.user.id);
    if (alreadyMember) {
      return res.status(409).json({ error: 'Already a member of this community' });
    }

    await Community.joinMember(id, req.user.id);
    res.status(201).json({ message: 'Successfully joined community' });
  } catch (err) {
    next(err);
  }
};

exports.leaveCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.createdBy === req.user.id) {
      return res.status(403).json({ error: 'Community creator cannot leave' });
    }

    await Community.leaveMember(id, req.user.id);
    res.json({ message: 'Successfully left community' });
  } catch (err) {
    next(err);
  }
};

exports.getCommunityMembers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    if (!isValidUUID(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const members = await Community.getMembers(id, limit, offset);
    res.json(members);
  } catch (err) {
    next(err);
  }
};

exports.checkUnique = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const existing = await Community.findByName(name);
    res.json({ exists: !!existing });
  } catch (err) {
    next(err);
  }
};

exports.getCommunityReports = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    // Check if the user is the owner
    if (community.createdBy !== req.user.id) {
      return res.status(403).json({ error: 'Only community owner can access reports' });
    }

    const Post = require('../models/postModel');
    const [postReports, commentReports] = await Promise.all([
      Post.getReportsByCommunity(id, 50, 0),
      Post.getCommentReportsByCommunity(id, 50, 0)
    ]);

    const combinedReports = [...postReports, ...commentReports].sort((a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json(combinedReports);
  } catch (err) {
    next(err);
  }
};
