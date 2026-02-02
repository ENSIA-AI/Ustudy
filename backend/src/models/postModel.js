const pool = require('../config/db');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const Post = {};

Post.create = async (postData) => {
  const { communityId, createdBy, title, textContent, image, imageFilename } = postData;

  const result = await pool.query(
    `INSERT INTO community_posts (community_id, created_by, title, text_content, image, image_filename)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, community_id, created_by, title, text_content, image, image_filename, up_votes, comments_count, created_at, updated_at`,
    [communityId, createdBy, title, textContent, image || null, imageFilename || null]
  );

  return result.rows[0];
};

Post.findById = async (id) => {
  const result = await pool.query(
    `SELECT cp.id, cp.community_id, cp.created_by, cp.title, cp.text_content, cp.image, cp.image_filename, cp.up_votes, cp.comments_count, cp.created_at, cp.updated_at,
            u.name, u.fullname, u.avatar
     FROM community_posts cp
     JOIN users u ON cp.created_by = u.id
     WHERE cp.id = $1`,
    [id]
  );

  return result.rows.length > 0 ? result.rows[0] : null;
};

Post.getByCommunity = async (communityId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT cp.id, cp.community_id, cp.created_by, cp.title, cp.text_content, cp.image, cp.image_filename, cp.up_votes, cp.comments_count, cp.created_at, cp.updated_at,
            u.name, u.fullname, u.avatar
     FROM community_posts cp
     JOIN users u ON cp.created_by = u.id
     WHERE cp.community_id = $1
     ORDER BY cp.created_at DESC
     LIMIT $2 OFFSET $3`,
    [communityId, limit, offset]
  );

  return result.rows;
};

Post.getTrending = async (limit = 10) => {
  const result = await pool.query(
    `SELECT cp.id, cp.community_id, cp.created_by, cp.title, cp.text_content, cp.image, cp.image_filename, cp.up_votes, cp.comments_count, cp.created_at, cp.updated_at,
            u.name, u.fullname, u.avatar,
            c.name as community_name
     FROM community_posts cp
     JOIN users u ON cp.created_by = u.id
     JOIN communities c ON cp.community_id = c.id
     ORDER BY cp.up_votes DESC, cp.created_at DESC
     LIMIT $1`,
    [limit]
  );

  return result.rows;
};

Post.update = async (id, updates) => {
  const { title, textContent, image, imageFilename } = updates;

  const result = await pool.query(
    `UPDATE community_posts SET 
     title = COALESCE($1, title),
     text_content = COALESCE($2, text_content),
     image = COALESCE($3, image),
     image_filename = COALESCE($4, image_filename),
     updated_at = NOW()
     WHERE id = $5
     RETURNING id, community_id, created_by, title, text_content, image, image_filename, up_votes, comments_count, created_at, updated_at`,
    [title || null, textContent || null, image || null, imageFilename || null, id]
  );

  return result.rows.length > 0 ? result.rows[0] : null;
};

Post.delete = async (id) => {
  const result = await pool.query(
    `DELETE FROM community_posts WHERE id = $1 RETURNING id`,
    [id]
  );

  return result.rowCount > 0;
};

Post.upvote = async (postId, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existingVote = await client.query(
      `SELECT id, vote_type FROM post_votes WHERE post_id = $1 AND user_id = $2`,
      [postId, userId]
    );

    if (existingVote.rowCount > 0) {
      const voteType = existingVote.rows[0].vote_type;
      if (voteType === 'upvote') {
        await client.query(
          `DELETE FROM post_votes WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query(
          `UPDATE community_posts SET up_votes = GREATEST(up_votes - 1, 0) WHERE id = $1`,
          [postId]
        );
        await client.query('COMMIT');
        return 'removed';
      } else if (voteType === 'downvote') {
        await client.query(
          `UPDATE post_votes SET vote_type = 'upvote' WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query(
          `UPDATE community_posts SET up_votes = up_votes + 2 WHERE id = $1`,
          [postId]
        );
        await client.query('COMMIT');
        return 'upvoted';
      }
    } else {
      await client.query(
        `INSERT INTO post_votes (post_id, user_id, vote_type) VALUES ($1, $2, 'upvote')`,
        [postId, userId]
      );
      await client.query(
        `UPDATE community_posts SET up_votes = up_votes + 1 WHERE id = $1`,
        [postId]
      );
      await client.query('COMMIT');
      return 'upvoted';
    }
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

Post.downvote = async (postId, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existingVote = await client.query(
      `SELECT id, vote_type FROM post_votes WHERE post_id = $1 AND user_id = $2`,
      [postId, userId]
    );

    if (existingVote.rowCount > 0) {
      const voteType = existingVote.rows[0].vote_type;
      if (voteType === 'downvote') {
        await client.query(
          `DELETE FROM post_votes WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query(
          `UPDATE community_posts SET up_votes = up_votes + 1 WHERE id = $1`,
          [postId]
        );
        await client.query('COMMIT');
        return 'removed';
      } else if (voteType === 'upvote') {
        await client.query(
          `UPDATE post_votes SET vote_type = 'downvote' WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query(
          `UPDATE community_posts SET up_votes = GREATEST(up_votes - 2, 0) WHERE id = $1`,
          [postId]
        );
        await client.query('COMMIT');
        return 'downvoted';
      }
    } else {
      await client.query(
        `INSERT INTO post_votes (post_id, user_id, vote_type) VALUES ($1, $2, 'downvote')`,
        [postId, userId]
      );
      await client.query(
        `UPDATE community_posts SET up_votes = GREATEST(up_votes - 1, 0) WHERE id = $1`,
        [postId]
      );
      await client.query('COMMIT');
      return 'downvoted';
    }
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

Post.getUserVote = async (postId, userId) => {
  const result = await pool.query(
    `SELECT vote_type FROM post_votes WHERE post_id = $1 AND user_id = $2`,
    [postId, userId]
  );

  return result.rows.length > 0 ? result.rows[0].vote_type : null;
};

Post.addComment = async (postId, userId, textContent) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const result = await client.query(
      `INSERT INTO post_comments (post_id, user_id, text_content)
       VALUES ($1, $2, $3)
       RETURNING id, post_id, user_id, text_content, created_at, updated_at`,
      [postId, userId, textContent]
    );

    await client.query(
      `UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = $1`,
      [postId]
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

Post.getComments = async (postId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT pc.id, pc.post_id, pc.user_id, pc.text_content, pc.created_at, pc.updated_at,
            u.name, u.fullname, u.avatar
     FROM post_comments pc
     JOIN users u ON pc.user_id = u.id
     WHERE pc.post_id = $1
     ORDER BY pc.created_at ASC
     LIMIT $2 OFFSET $3`,
    [postId, limit, offset]
  );

  return result.rows;
};

Post.updateComment = async (commentId, textContent) => {
  const result = await pool.query(
    `UPDATE post_comments SET text_content = $1, updated_at = NOW() WHERE id = $2
     RETURNING id, post_id, user_id, text_content, created_at, updated_at`,
    [textContent, commentId]
  );

  return result.rows.length > 0 ? result.rows[0] : null;
};

Post.deleteComment = async (commentId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const commentResult = await client.query(
      `SELECT post_id FROM post_comments WHERE id = $1`,
      [commentId]
    );

    if (commentResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return false;
    }

    const postId = commentResult.rows[0].post_id;

    await client.query(
      `DELETE FROM post_comments WHERE id = $1`,
      [commentId]
    );

    await client.query(
      `UPDATE community_posts SET comments_count = GREATEST(comments_count - 1, 0) WHERE id = $1`,
      [postId]
    );

    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = Post;
