const pool = require('../config/db');

const Community = {};

// Supabase schema uses:
// - community table (not communities)
// - community_id (UUID, not integer)
// - community_name (not name)
// - owner_id (not created_by)
// - community_interests joins to interest table

Community.create = async (communityData) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { name, description, image, imageFilename, createdBy, interests, rules } = communityData;

    // Insert into community table
    const result = await client.query(
      `INSERT INTO community (community_name, community_description, communinty_image, owner_id, community_members)
       VALUES ($1, $2, $3, $4, 1)
       RETURNING community_id, community_name, community_description, communinty_image, owner_id, created_at, community_members`,
      [name, description, image || '', createdBy]
    );

    const communityId = result.rows[0].community_id;

    // Add interests if provided (need to find interest UUIDs from interest table)
    if (interests && interests.length > 0) {
      for (const interestName of interests) {
        // Find or skip if interest doesn't exist
        const interestResult = await client.query(
          `SELECT interest_id FROM interest WHERE LOWER(interest_name) = LOWER($1) LIMIT 1`,
          [interestName]
        );

        if (interestResult.rows.length > 0) {
          await client.query(
            `INSERT INTO community_interests (community_id, interest_id)
             VALUES ($1, $2)
             ON CONFLICT (community_id, interest_id) DO NOTHING`,
            [communityId, interestResult.rows[0].interest_id]
          );
        }
      }
    }

    // Add rules if provided
    if (rules) {
      const rulesArray = Array.isArray(rules) ? rules : rules.split('\n').filter(r => r.trim());
      for (let i = 0; i < rulesArray.length; i++) {
        await client.query(
          `INSERT INTO community_rules (community_id, text_content, order_index)
           VALUES ($1, $2, $3)`,
          [communityId, rulesArray[i].trim(), i]
        );
      }
    }

    await client.query('COMMIT');

    const community = result.rows[0];
    return {
      id: community.community_id,
      name: community.community_name,
      description: community.community_description,
      image: community.communinty_image,
      createdBy: community.owner_id,
      membersCount: community.community_members,
      createdAt: community.created_at,
      interests: interests || [],
      rules: Array.isArray(rules) ? rules : (rules ? rules.split('\n').filter(r => r.trim()) : [])
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

Community.findById = async (id) => {
  const result = await pool.query(
    `SELECT community_id, community_name, community_description, communinty_image, owner_id, created_at, community_members
     FROM community WHERE community_id = $1`,
    [id]
  );

  if (result.rows.length === 0) return null;

  const community = result.rows[0];

  // Get interests
  const interestsResult = await pool.query(
    `SELECT i.interest_name 
     FROM community_interests ci
     JOIN interest i ON ci.interest_id = i.interest_id
     WHERE ci.community_id = $1`,
    [id]
  );

  community.interests = interestsResult.rows.map(row => row.interest_name);

  // Get rules
  const rulesResult = await pool.query(
    `SELECT text_content FROM community_rules WHERE community_id = $1 ORDER BY order_index ASC`,
    [id]
  );
  community.rules = rulesResult.rows.map(row => row.text_content);

  // Map to expected format
  return {
    id: community.community_id,
    name: community.community_name,
    description: community.community_description,
    image: community.communinty_image,
    createdBy: community.owner_id,
    membersCount: community.community_members,
    createdAt: community.created_at,
    interests: community.interests,
    rules: community.rules
  };
};

Community.findByName = async (name) => {
  const result = await pool.query(
    `SELECT community_id, community_name, community_description, communinty_image, owner_id, created_at, community_members
     FROM community WHERE LOWER(community_name) = LOWER($1)`,
    [name]
  );

  if (result.rows.length === 0) return null;

  const community = result.rows[0];

  const interestsResult = await pool.query(
    `SELECT i.interest_name 
     FROM community_interests ci
     JOIN interest i ON ci.interest_id = i.interest_id
     WHERE ci.community_id = $1`,
    [community.community_id]
  );

  community.interests = interestsResult.rows.map(row => row.interest_name);

  // Get rules
  const rulesResult = await pool.query(
    `SELECT text_content FROM community_rules WHERE community_id = $1 ORDER BY order_index ASC`,
    [community.community_id]
  );
  community.rules = rulesResult.rows.map(row => row.text_content);

  return {
    id: community.community_id,
    name: community.community_name,
    description: community.community_description,
    image: community.communinty_image,
    createdBy: community.owner_id,
    membersCount: community.community_members,
    createdAt: community.created_at,
    interests: community.interests,
    rules: community.rules
  };
};

Community.getAll = async (limit = 50, offset = 0, search = "") => {
  let query = `
    SELECT community_id, community_name, community_description, communinty_image, owner_id, created_at, community_members
    FROM community
  `;
  let queryParams = [];
  let paramIndex = 1;

  if (search) {
    query += ` WHERE community_name ILIKE $${paramIndex} OR community_description ILIKE $${paramIndex}`;
    queryParams.push(`%${search}%`);
    paramIndex++;
  }

  query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(limit, offset);

  const result = await pool.query(query, queryParams);

  const communities = [];
  for (const row of result.rows) {
    const interestsResult = await pool.query(
      `SELECT i.interest_name 
       FROM community_interests ci
       JOIN interest i ON ci.interest_id = i.interest_id
       WHERE ci.community_id = $1`,
      [row.community_id]
    );

    // Get rules
    const rulesResult = await pool.query(
      `SELECT text_content FROM community_rules WHERE community_id = $1 ORDER BY order_index ASC`,
      [row.community_id]
    );

    communities.push({
      id: row.community_id,
      name: row.community_name,
      description: row.community_description,
      image: row.communinty_image,
      createdBy: row.owner_id,
      membersCount: row.community_members,
      createdAt: row.created_at,
      interests: interestsResult.rows.map(i => i.interest_name),
      rules: rulesResult.rows.map(r => r.text_content)
    });
  }

  return communities;
};

Community.update = async (id, updates) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { description, image, interests, rules } = updates;

    const result = await client.query(
      `UPDATE community SET 
       community_description = COALESCE($1, community_description),
       communinty_image = COALESCE($2, communinty_image)
       WHERE community_id = $3
       RETURNING community_id, community_name, community_description, communinty_image, owner_id, created_at, community_members`,
      [description || null, image || null, id]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    // Update interests if provided
    if (interests) {
      await client.query(
        `DELETE FROM community_interests WHERE community_id = $1`,
        [id]
      );

      for (const interestName of interests) {
        const interestResult = await client.query(
          `SELECT interest_id FROM interest WHERE LOWER(interest_name) = LOWER($1) LIMIT 1`,
          [interestName]
        );

        if (interestResult.rows.length > 0) {
          await client.query(
            `INSERT INTO community_interests (community_id, interest_id)
             VALUES ($1, $2)`,
            [id, interestResult.rows[0].interest_id]
          );
        }
      }
    }

    // Update rules if provided
    if (rules !== undefined) {
      await client.query(
        `DELETE FROM community_rules WHERE community_id = $1`,
        [id]
      );

      if (rules) {
        const rulesArray = Array.isArray(rules) ? rules : rules.split('\n').filter(r => r.trim());
        for (let i = 0; i < rulesArray.length; i++) {
          await client.query(
            `INSERT INTO community_rules (community_id, text_content, order_index)
             VALUES ($1, $2, $3)`,
            [id, rulesArray[i].trim(), i]
          );
        }
      }
    }

    await client.query('COMMIT');

    const community = result.rows[0];
    const interestsResult = await pool.query(
      `SELECT i.interest_name 
       FROM community_interests ci
       JOIN interest i ON ci.interest_id = i.interest_id
       WHERE ci.community_id = $1`,
      [id]
    );

    return {
      id: community.community_id,
      name: community.community_name,
      description: community.community_description,
      image: community.communinty_image,
      createdBy: community.owner_id,
      membersCount: community.community_members,
      createdAt: community.created_at,
      interests: interestsResult.rows.map(row => row.interest_name),
      rules: rules !== undefined ? (Array.isArray(rules) ? rules : (rules ? rules.split('\n').filter(r => r.trim()) : [])) : undefined
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

Community.delete = async (id) => {
  const result = await pool.query(
    `DELETE FROM community WHERE community_id = $1 RETURNING community_id`,
    [id]
  );

  return result.rowCount > 0;
};

// Note: Supabase schema doesn't have community_members table
// Communities track member count but not individual memberships
Community.joinMember = async (communityId, userId) => {
  // Update community_members count
  await pool.query(
    `UPDATE community SET community_members = community_members + 1 WHERE community_id = $1`,
    [communityId]
  );
  return true;
};

Community.leaveMember = async (communityId, userId) => {
  await pool.query(
    `UPDATE community SET community_members = GREATEST(community_members - 1, 0) WHERE community_id = $1`,
    [communityId]
  );
  return true;
};

Community.isMember = async (communityId, userId) => {
  // Without a membership table, we can't track this
  // Return false for now
  return false;
};

Community.getMembers = async (communityId, limit = 50, offset = 0) => {
  // Without a membership table, return empty array
  return [];
};

module.exports = Community;
