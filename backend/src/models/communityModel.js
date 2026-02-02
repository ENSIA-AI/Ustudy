const pool = require('../config/db');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const Community = {};

Community.create = async (communityData) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { name, description, image, imageFilename, createdBy, interests } = communityData;

    const result = await client.query(
      `INSERT INTO communities (name, description, image, image_filename, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, description, image, image_filename, created_by, created_at`,
      [name, description, image || null, imageFilename || null, createdBy]
    );

    const communityId = result.rows[0].id;

    if (interests && interests.length > 0) {
      for (const interest of interests) {
        await client.query(
          `INSERT INTO community_interests (community_id, interest_name)
           VALUES ($1, $2)`,
          [communityId, interest]
        );
      }
    }

    await client.query(
      `INSERT INTO community_members (community_id, user_id)
       VALUES ($1, $2)`,
      [communityId, createdBy]
    );

    await client.query('COMMIT');

    const community = result.rows[0];
    community.interests = interests || [];
    return community;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

Community.findById = async (id) => {
  const result = await pool.query(
    `SELECT id, name, description, image, image_filename, created_by, created_at, updated_at, members_count
     FROM communities WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) return null;

  const community = result.rows[0];
  const interestsResult = await pool.query(
    `SELECT interest_name FROM community_interests WHERE community_id = $1`,
    [id]
  );

  community.interests = interestsResult.rows.map(row => row.interest_name);
  return community;
};

Community.findByName = async (name) => {
  const result = await pool.query(
    `SELECT id, name, description, image, image_filename, created_by, created_at, updated_at, members_count
     FROM communities WHERE LOWER(name) = LOWER($1)`,
    [name]
  );

  if (result.rows.length === 0) return null;

  const community = result.rows[0];
  const interestsResult = await pool.query(
    `SELECT interest_name FROM community_interests WHERE community_id = $1`,
    [community.id]
  );

  community.interests = interestsResult.rows.map(row => row.interest_name);
  return community;
};

Community.getAll = async (limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT id, name, description, image, image_filename, created_by, created_at, updated_at, members_count
     FROM communities ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  const communities = result.rows;
  for (const community of communities) {
    const interestsResult = await pool.query(
      `SELECT interest_name FROM community_interests WHERE community_id = $1`,
      [community.id]
    );
    community.interests = interestsResult.rows.map(row => row.interest_name);
  }

  return communities;
};

Community.update = async (id, updates) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { name, description, image, imageFilename, interests } = updates;

    const result = await client.query(
      `UPDATE communities SET name = COALESCE($1, name), 
       description = COALESCE($2, description),
       image = COALESCE($3, image),
       image_filename = COALESCE($4, image_filename),
       updated_at = NOW()
       WHERE id = $5
       RETURNING id, name, description, image, image_filename, created_by, created_at, updated_at`,
      [name || null, description || null, image || null, imageFilename || null, id]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    if (interests) {
      await client.query(
        `DELETE FROM community_interests WHERE community_id = $1`,
        [id]
      );

      for (const interest of interests) {
        await client.query(
          `INSERT INTO community_interests (community_id, interest_name)
           VALUES ($1, $2)`,
          [id, interest]
        );
      }
    }

    await client.query('COMMIT');

    const community = result.rows[0];
    const interestsResult = await pool.query(
      `SELECT interest_name FROM community_interests WHERE community_id = $1`,
      [id]
    );
    community.interests = interestsResult.rows.map(row => row.interest_name);
    return community;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

Community.delete = async (id) => {
  const result = await pool.query(
    `DELETE FROM communities WHERE id = $1 RETURNING id`,
    [id]
  );

  return result.rowCount > 0;
};

Community.joinMember = async (communityId, userId) => {
  try {
    await pool.query(
      `INSERT INTO community_members (community_id, user_id)
       VALUES ($1, $2)`,
      [communityId, userId]
    );

    await pool.query(
      `UPDATE communities SET members_count = members_count + 1 WHERE id = $1`,
      [communityId]
    );

    return true;
  } catch (err) {
    if (err.code === '23505') return false;
    throw err;
  }
};

Community.leaveMember = async (communityId, userId) => {
  const result = await pool.query(
    `DELETE FROM community_members WHERE community_id = $1 AND user_id = $2`,
    [communityId, userId]
  );

  if (result.rowCount > 0) {
    await pool.query(
      `UPDATE communities SET members_count = GREATEST(members_count - 1, 0) WHERE id = $1`,
      [communityId]
    );
  }

  return result.rowCount > 0;
};

Community.isMember = async (communityId, userId) => {
  const result = await pool.query(
    `SELECT id FROM community_members WHERE community_id = $1 AND user_id = $2`,
    [communityId, userId]
  );

  return result.rowCount > 0;
};

Community.getMembers = async (communityId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT u.id, u.name, u.fullname, u.avatar
     FROM community_members cm
     JOIN users u ON cm.user_id = u.id
     WHERE cm.community_id = $1
     ORDER BY cm.joined_at DESC
     LIMIT $2 OFFSET $3`,
    [communityId, limit, offset]
  );

  return result.rows;
};

module.exports = Community;
