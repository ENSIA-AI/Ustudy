const Community = require('../models/communityModel');
const pool = require('../config/db');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

exports.createCommunity = async (req, res, next) => {
  try {
    const { name, description, interests } = req.body;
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

    const validatedInterests = interests && Array.isArray(interests) 
      ? interests.filter(i => typeof i === 'string' && i.trim().length > 0).slice(0, 20)
      : [];

    if (validatedInterests.length === 0) {
      return res.status(400).json({ error: 'At least one interest is required' });
    }

    const community = await Community.create({
      name: name.trim(),
      description: description.trim(),
      image: image || null,
      imageFilename: imageFilename || null,
      createdBy: req.user.id,
      interests: validatedInterests
    });

    res.status(201).json({
      id: community.id,
      name: community.name,
      description: community.description,
      createdBy: community.created_by,
      interests: community.interests,
      createdAt: community.created_at
    });
  } catch (err) {
    next(err);
  }
};

exports.getCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const isMember = req.user ? await Community.isMember(id, req.user.id) : false;

    res.json({
      id: community.id,
      name: community.name,
      description: community.description,
      createdBy: community.created_by,
      interests: community.interests,
      membersCount: community.members_count,
      createdAt: community.created_at,
      updatedAt: community.updated_at,
      isMember: isMember
    });
  } catch (err) {
    next(err);
  }
};

exports.listCommunities = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = Math.max(parseInt(req.query.offset) || 0, 0);

    const communities = await Community.getAll(limit, offset);

    const result = communities.map(c => ({
      id: c.id,
      name: c.name,
      description: c.description,
      createdBy: c.created_by,
      interests: c.interests,
      membersCount: c.members_count,
      createdAt: c.created_at
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.updateCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { description, interests } = req.body;
    const image = req.file?.buffer;
    const imageFilename = req.file?.originalname;

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.created_by !== req.user.id) {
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

    const validatedInterests = interests && Array.isArray(interests)
      ? interests.filter(i => typeof i === 'string' && i.trim().length > 0).slice(0, 20)
      : community.interests;

    if (validatedInterests.length === 0) {
      return res.status(400).json({ error: 'At least one interest is required' });
    }

    const updated = await Community.update(id, {
      description: description || undefined,
      image: image || undefined,
      imageFilename: imageFilename || undefined,
      interests: validatedInterests
    });

    res.json({
      id: updated.id,
      name: updated.name,
      description: updated.description,
      createdBy: updated.created_by,
      interests: updated.interests,
      updatedAt: updated.updated_at
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteCommunity = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.created_by !== req.user.id) {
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

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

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

    if (!id || isNaN(id)) {
      return res.status(400).json({ error: 'Invalid community ID' });
    }

    const community = await Community.findById(id);
    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const isMember = await Community.isMember(id, req.user.id);
    if (!isMember) {
      return res.status(409).json({ error: 'Not a member of this community' });
    }

    if (community.created_by === req.user.id) {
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

    if (!id || isNaN(id)) {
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
