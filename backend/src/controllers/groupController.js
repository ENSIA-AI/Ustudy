const Group = require('../models/groupModel');

const isValidUUID = (id) => {
    const regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return regex.test(id);
};

exports.createGroup = async (req, res, next) => {
    try {
        const {
            title, description, size, location, skillLevel,
            schedule, discordLink, deployed, status, image,
            tags
        } = req.body;

        if (!title || !description) {
            return res.status(400).json({ error: 'Title and description are required' });
        }

        const groupData = {
            title,
            description,
            size: parseInt(size) || 5,
            location: location || 'Remote',
            skill_level: skillLevel || 'Beginner',
            schedule: schedule || {},
            discord_link: discordLink,
            deployed: deployed || false,
            status: status || 'Discover',
            image: image || '/default-group.png',
            organizer_id: req.user.id,
            tags
        };

        const newGroup = await Group.create(groupData);

        const fullGroup = await Group.findById(newGroup.id);
        res.status(201).json(fullGroup);

    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Group with this title already exists' });
        }
        next(err);
    }
};

exports.getAllGroups = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit, 10) || 100;
        const offset = parseInt(req.query.offset, 10) || 0;

        const groups = await Group.getDiscoverableForUser(req.user.id, limit, offset);
        res.json(groups);
    } catch (err) {
        next(err);
    }
};

exports.getGroupById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) return res.status(400).json({ error: 'Invalid ID' });

        const group = await Group.findById(id);
        if (!group) return res.status(404).json({ error: 'Group not found' });

        res.json(group);
    } catch (err) {
        next(err);
    }
};

exports.getOwnedGroups = async (req, res, next) => {
    try {
        const groups = await Group.getOwned(req.user.id);
        res.json(groups);
    } catch (err) {
        next(err);
    }
};

exports.getJoinedGroups = async (req, res, next) => {
    try {
        const groups = await Group.getJoined(req.user.id);
        res.json(groups);
    } catch (err) {
        next(err);
    }
};

exports.getRequestedGroups = async (req, res, next) => {
    try {
        const groups = await Group.getRequested(req.user.id);
        res.json(groups);
    } catch (err) {
        next(err);
    }
};

exports.updateGroup = async (req, res, next) => {
    try {
        const { id } = req.params;
        const group = await Group.findById(id);
        if (!group) return res.status(404).json({ error: 'Group not found' });

        if (group.organizer_id !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to update this group' });
        }

        const updateData = {};
        if (req.body.title !== undefined) updateData.title = req.body.title;
        if (req.body.description !== undefined) updateData.description = req.body.description;
        if (req.body.size !== undefined) updateData.size = req.body.size;
        if (req.body.location !== undefined) updateData.location = req.body.location;
        if (req.body.skillLevel !== undefined) updateData.skill_level = req.body.skillLevel;
        if (req.body.schedule !== undefined) updateData.schedule = req.body.schedule;
        if (req.body.discordLink !== undefined) updateData.discord_link = req.body.discordLink;
        if (req.body.deployed !== undefined) updateData.deployed = req.body.deployed;
        if (req.body.status !== undefined) updateData.status = req.body.status;
        if (req.body.image !== undefined) updateData.image = req.body.image;
        if (req.body.tags !== undefined) updateData.tags = req.body.tags;

        const updated = await Group.update(id, updateData);
        const fullGroup = await Group.findById(id);
        res.json(fullGroup);
    } catch (err) {
        next(err);
    }
};

exports.deleteGroup = async (req, res, next) => {
    try {
        const { id } = req.params;
        const group = await Group.findById(id);
        if (!group) return res.status(404).json({ error: 'Group not found' });

        if (group.organizer_id !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized' });
        }

        await Group.delete(id);
        res.json({ message: 'Group deleted' });
    } catch (err) {
        next(err);
    }
};

exports.joinGroup = async (req, res, next) => {
    try {
        const { id } = req.params;
        const group = await Group.findById(id);
        if (!group) return res.status(404).json({ error: 'Group not found' });

        const isMember = (group.members || []).some(m => m.id === req.user.id);
        if (isMember) return res.status(400).json({ error: 'Already a member' });

        await Group.addRequest(id, req.user.id);
        return res.json({ message: 'Join request sent', status: 'pending' });

    } catch (err) {
        next(err);
    }
};

exports.acceptRequest = async (req, res, next) => {
    try {
        const { id, userId } = req.params;
        const group = await Group.findById(id);

        if (group.organizer_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

        await Group.addMember(id, userId);
        await Group.removeRequest(id, userId);

        res.json({ message: 'Request accepted' });
    } catch (err) { next(err); }
};

exports.refuseRequest = async (req, res, next) => {
    try {
        const { id, userId } = req.params;
        const group = await Group.findById(id);
        if (group.organizer_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

        await Group.removeRequest(id, userId);
        res.json({ message: 'Request refused' });
    } catch (err) { next(err); }
};

exports.leaveGroup = async (req, res, next) => {
    try {
        const { id } = req.params;
        await Group.removeMember(id, req.user.id);
        res.json({ message: 'Left group' });
    } catch (err) {
        next(err);
    }
};

exports.removeMember = async (req, res, next) => {
    try {
        const { id, userId } = req.params;
        const group = await Group.findById(id);
        if (group.organizer_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

        await Group.removeMember(id, userId);
        res.json({ message: 'Member removed' });
    } catch (err) {
        next(err);
    }
};

exports.addMemberByOrganizer = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;

        const group = await Group.findById(id);
        if (!group) return res.status(404).json({ error: 'Group not found' });

        if (group.organizer_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

        await Group.addMember(id, userId);
        await Group.removeRequest(id, userId);

        res.json({ message: 'Member added successfully' });
    } catch (err) { next(err); }
};

exports.cancelRequest = async (req, res, next) => {
    try {
        const { id } = req.params;
        await Group.removeRequest(id, req.user.id);
        res.json({ message: 'Request canceled' });
    } catch (err) {
        next(err);
    }
};
