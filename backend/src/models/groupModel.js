const pool = require('../config/db');
const crypto = require('crypto');

const Group = {};

Group.create = async (groupData) => {
  const {
    title,
    description,
    size,
    location,
    skill_level,
    schedule,
    discord_link,
    deployed,
    status,
    image,
    organizer_id
  } = groupData;

  const id = crypto.randomUUID();

  const query = `
    INSERT INTO groups (
      id, title, description, size, location, skill_level, 
      schedule, discord_link, deployed, status, image, organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    RETURNING *;
  `;

  const values = [
    id,
    title,
    description,
    size,
    location,
    skill_level,
    schedule,
    discord_link,
    deployed,
    status,
    image,
    organizer_id
  ];

  const { rows } = await pool.query(query, values);
  const newGroup = rows[0];

  if (groupData.tags && Array.isArray(groupData.tags) && groupData.tags.length > 0) {
    for (const tagName of groupData.tags) {
      let tagRes = await pool.query('SELECT id FROM tags WHERE tag_name = $1', [tagName]);
      let tagId;

      if (tagRes.rows.length > 0) {
        tagId = tagRes.rows[0].id;
      } else {
        try {
          const newTagRes = await pool.query('INSERT INTO tags (tag_name) VALUES ($1) RETURNING id', [tagName]);
          tagId = newTagRes.rows[0].id;
        } catch (err) {
          const existing = await pool.query('SELECT id FROM tags WHERE tag_name = $1', [tagName]);
          if (existing.rows.length > 0) tagId = existing.rows[0].id;
        }
      }

      if (tagId) {
        await pool.query(
          'INSERT INTO group_tags (group_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [newGroup.id, tagId]
        );
      }
    }
  }

  return newGroup;
};

Group.findById = async (id) => {
  const query = `
    SELECT 
      g.*,
      COALESCE(json_agg(DISTINCT jsonb_build_object('id', u.id, 'name', u.name, 'avatar', u.avatar)) FILTER (WHERE u.id IS NOT NULL), '[]'::json) as members,
      COALESCE(array_agg(DISTINCT t.tag_name) FILTER (WHERE t.tag_name IS NOT NULL), '{}'::text[]) as tags,
      json_build_object('id', org.id, 'name', org.name, 'rating', org.rating, 'avatar', org.avatar) as organizer
    FROM groups g
    LEFT JOIN group_members gm ON g.id = gm.group_id
    LEFT JOIN users u ON gm.user_id = u.id
    LEFT JOIN group_tags gt ON g.id = gt.group_id
    LEFT JOIN tags t ON gt.tag_id = t.id
    LEFT JOIN users org ON g.organizer_id = org.id
    WHERE g.id = $1
    GROUP BY g.id, org.id;
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
};

Group.getAll = async (limit = 100, offset = 0) => {
  const query = `
    SELECT 
      g.*,
      COALESCE(json_agg(DISTINCT jsonb_build_object('id', u.id, 'name', u.name, 'avatar', u.avatar)) FILTER (WHERE u.id IS NOT NULL), '[]'::json) as members,
      COALESCE(array_agg(DISTINCT t.tag_name) FILTER (WHERE t.tag_name IS NOT NULL), '{}'::text[]) as tags,
      json_build_object('id', org.id, 'name', org.name, 'rating', org.rating, 'avatar', org.avatar) as organizer
    FROM groups g
    LEFT JOIN group_members gm ON g.id = gm.group_id
    LEFT JOIN users u ON gm.user_id = u.id
    LEFT JOIN group_tags gt ON g.id = gt.group_id
    LEFT JOIN tags t ON gt.tag_id = t.id
    LEFT JOIN users org ON g.organizer_id = org.id
    WHERE g.deployed = true
    GROUP BY g.id, org.id
    LIMIT $1 OFFSET $2;
  `;
  const { rows } = await pool.query(query, [limit, offset]);
  return rows;
};

Group.getDiscoverableForUser = async (userId, limit = 100, offset = 0) => {
  const query = `
    SELECT
      g.*,
      COALESCE(
        json_agg(
          DISTINCT jsonb_build_object('id', u.id, 'name', u.name, 'avatar', u.avatar)
        ) FILTER (WHERE u.id IS NOT NULL),
        '[]'::json
      ) AS members,
      COALESCE(
        array_agg(DISTINCT t.tag_name) FILTER (WHERE t.tag_name IS NOT NULL),
        '{}'::text[]
      ) AS tags,
      json_build_object(
        'id', org.id,
        'name', org.name,
        'rating', org.rating,
        'avatar', org.avatar
      ) AS organizer
    FROM groups g
    LEFT JOIN group_members gm_all ON g.id = gm_all.group_id
    LEFT JOIN users u ON gm_all.user_id = u.id
    LEFT JOIN group_tags gt ON g.id = gt.group_id
    LEFT JOIN tags t ON gt.tag_id = t.id
    LEFT JOIN users org ON g.organizer_id = org.id
    WHERE
      g.deployed = true
      AND g.organizer_id <> $1
      AND NOT EXISTS (
        SELECT 1
        FROM group_members gm_self
        WHERE gm_self.group_id = g.id
          AND gm_self.user_id = $1
      )
      AND NOT EXISTS (
        SELECT 1
        FROM group_requests gr_self
        WHERE gr_self.group_id = g.id
          AND gr_self.user_id = $1
      )
    GROUP BY g.id, org.id
    LIMIT $2 OFFSET $3;
  `;

  const { rows } = await pool.query(query, [userId, limit, offset]);
  return rows;
};

Group.getOwned = async (userId) => {
  const query = `
    SELECT 
      g.*,
      (
        SELECT COALESCE(json_agg(jsonb_build_object('id', u.id, 'name', u.name, 'avatar', u.avatar)), '[]'::json)
        FROM group_members gm
        JOIN users u ON gm.user_id = u.id
        WHERE gm.group_id = g.id
      ) as members,
      (
        SELECT COALESCE(array_agg(t.tag_name), '{}'::text[])
        FROM group_tags gt
        JOIN tags t ON gt.tag_id = t.id
        WHERE gt.group_id = g.id
      ) as tags,
      (
        SELECT COALESCE(json_agg(jsonb_build_object('id', u.id, 'name', u.name, 'avatar', u.avatar)), '[]'::json)
        FROM group_requests gr
        JOIN users u ON gr.user_id = u.id
        WHERE gr.group_id = g.id
      ) as "joinRequests",
      json_build_object('id', org.id, 'name', org.name, 'rating', org.rating, 'avatar', org.avatar) as organizer
    FROM groups g
    LEFT JOIN users org ON g.organizer_id = org.id
    WHERE g.organizer_id = $1;
  `;
  const { rows } = await pool.query(query, [userId]);
  return rows;
};

Group.getJoined = async (userId) => {
  const query = `
    SELECT 
      g.*,
      COALESCE(json_agg(DISTINCT jsonb_build_object('id', u.id, 'name', u.name, 'avatar', u.avatar)) FILTER (WHERE u.id IS NOT NULL), '[]'::json) as members,
      COALESCE(array_agg(DISTINCT t.tag_name) FILTER (WHERE t.tag_name IS NOT NULL), '{}'::text[]) as tags,
      json_build_object('id', org.id, 'name', org.name, 'rating', org.rating, 'avatar', org.avatar) as organizer
    FROM groups g
    JOIN group_members gm_join ON g.id = gm_join.group_id
    LEFT JOIN group_members gm_all ON g.id = gm_all.group_id
    LEFT JOIN users u ON gm_all.user_id = u.id
    LEFT JOIN group_tags gt ON g.id = gt.group_id
    LEFT JOIN tags t ON gt.tag_id = t.id
    LEFT JOIN users org ON g.organizer_id = org.id
    WHERE gm_join.user_id = $1 AND g.organizer_id != $1
    GROUP BY g.id, org.id;
  `;
  const { rows } = await pool.query(query, [userId]);
  return rows;
};

Group.getRequested = async (userId) => {
  const query = `
    SELECT 
      g.*,
      COALESCE(json_agg(DISTINCT jsonb_build_object('id', u.id, 'name', u.name, 'avatar', u.avatar)) FILTER (WHERE u.id IS NOT NULL), '[]'::json) as members,
      COALESCE(array_agg(DISTINCT t.tag_name) FILTER (WHERE t.tag_name IS NOT NULL), '{}'::text[]) as tags,
      json_build_object('id', org.id, 'name', org.name, 'rating', org.rating, 'avatar', org.avatar) as organizer
    FROM groups g
    JOIN group_requests gr ON g.id = gr.group_id
    LEFT JOIN group_members gm ON g.id = gm.group_id
    LEFT JOIN users u ON gm.user_id = u.id
    LEFT JOIN group_tags gt ON g.id = gt.group_id
    LEFT JOIN tags t ON gt.tag_id = t.id
    LEFT JOIN users org ON g.organizer_id = org.id
    WHERE gr.user_id = $1
    GROUP BY g.id, org.id;
  `;
  const { rows } = await pool.query(query, [userId]);
  return rows;
};

Group.addMember = async (groupId, userId) => {
  const query = `
    INSERT INTO group_members (group_id, user_id)
    VALUES ($1, $2)
    ON CONFLICT DO NOTHING
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [groupId, userId]);
  return rows[0];
};

Group.removeMember = async (groupId, userId) => {
  const query = `
    DELETE FROM group_members WHERE group_id = $1 AND user_id = $2 RETURNING *;
  `;
  const { rows } = await pool.query(query, [groupId, userId]);
  return rows[0];
};

Group.update = async (id, updates) => {
  const fields = [];
  const values = [];
  let idx = 1;

  for (const [key, value] of Object.entries(updates)) {
    if (key === 'tags' || key === 'members') continue;

    if (key === 'schedule' && typeof value === 'object') {
      fields.push(`${key} = $${idx}::jsonb`);
      values.push(JSON.stringify(value));
    } else {
      fields.push(`${key} = $${idx}`);
      values.push(value);
    }
    idx++;
  }
  values.push(id);

  const query = `
    UPDATE groups SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *;
  `;
  const { rows } = await pool.query(query, values);
  const updatedGroup = rows[0];

  if (updates.tags && Array.isArray(updates.tags)) {
    await pool.query('DELETE FROM group_tags WHERE group_id = $1', [id]);

    if (updates.tags.length > 0) {
      for (const tagName of updates.tags) {
        let tagId;
        const tagRes = await pool.query('SELECT id FROM tags WHERE tag_name = $1', [tagName]);
        if (tagRes.rows.length > 0) {
          tagId = tagRes.rows[0].id;
        } else {
          try {
            const newTagRes = await pool.query('INSERT INTO tags (tag_name) VALUES ($1) RETURNING id', [tagName]);
            tagId = newTagRes.rows[0].id;
          } catch (err) {
            const existing = await pool.query('SELECT id FROM tags WHERE tag_name = $1', [tagName]);
            if (existing.rows.length > 0) tagId = existing.rows[0].id;
          }
        }

        if (tagId) {
          await pool.query(
            'INSERT INTO group_tags (group_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [id, tagId]
          );
        }
      }
    }
  }

  return updatedGroup;
};

Group.addRequest = async (groupId, userId) => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS group_requests (
      group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW(),
      PRIMARY KEY (group_id, user_id)
    )
  `);

  const query = `
    INSERT INTO group_requests (group_id, user_id)
    VALUES ($1, $2)
    ON CONFLICT DO NOTHING
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [groupId, userId]);
  return rows[0];
};

Group.removeRequest = async (groupId, userId) => {
  const query = `
    DELETE FROM group_requests WHERE group_id = $1 AND user_id = $2 RETURNING *;
  `;
  await pool.query(query, [groupId, userId]);
};

Group.delete = async (id) => {
  const query = `DELETE FROM groups WHERE id = $1 RETURNING *;`;
  const { rows } = await pool.query(query, [id]);
  return rows[0];
};

module.exports = Group;

module.exports = Group;
