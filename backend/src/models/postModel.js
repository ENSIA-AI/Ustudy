const pool = require('../config/db');

const Post = {};

// Supabase schema uses:
// - post table (not community_posts)
// - post_id (UUID, not integer)
// - author_id (not created_by)
// - post_votes with enum vote_type (values: 'up', 'down')
// - comment table (not post_comments)

Post.create = async (postData) => {
  const { communityId, createdBy, title, textContent, image, imageFilename } = postData;

  const result = await pool.query(
    `INSERT INTO post (community_id, author_id, title, text_content, post_image)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING post_id, community_id, author_id, title, text_content, post_image, created_at`,
    [communityId, createdBy, title, textContent, image || '']
  );

  const post = result.rows[0];
  return {
    id: post.post_id,
    communityId: post.community_id,
    title: post.title,
    textContent: post.text_content,
    upVotes: 0,
    commentsCount: 0,
    createdAt: post.created_at
  };
};

Post.findById = async (id) => {
  const result = await pool.query(
    `SELECT p.post_id, p.community_id, p.author_id, p.title, p.text_content, p.post_image, p.created_at,
            u.name, u.fullname, u.avatar
     FROM post p
     JOIN users u ON p.author_id = u.id
     WHERE p.post_id = $1`,
    [id]
  );

  if (result.rows.length === 0) return null;

  const post = result.rows[0];

  // Get vote count
  const voteResult = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE vote = 'up') - COUNT(*) FILTER (WHERE vote = 'down') as up_votes
     FROM post_votes WHERE post_id = $1`,
    [id]
  );

  // Get comment count
  const commentResult = await pool.query(
    `SELECT COUNT(*) as count FROM comment WHERE post_id = $1`,
    [id]
  );

  return {
    id: post.post_id,
    communityId: post.community_id,
    title: post.title,
    textContent: post.text_content,
    createdBy: {
      id: post.author_id,
      name: post.name,
      fullname: post.fullname,
      avatar: post.avatar
    },
    upVotes: parseInt(voteResult.rows[0].up_votes) || 0,
    commentsCount: parseInt(commentResult.rows[0].count) || 0,
    createdAt: post.created_at
  };
};

Post.getByCommunity = async (communityId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT p.post_id, p.community_id, p.author_id, p.title, p.text_content, p.post_image, p.created_at,
            u.name, u.fullname, u.avatar
     FROM post p
     JOIN users u ON p.author_id = u.id
     WHERE p.community_id = $1
     ORDER BY p.created_at DESC
     LIMIT $2 OFFSET $3`,
    [communityId, limit, offset]
  );

  const posts = [];
  for (const row of result.rows) {
    const voteResult = await pool.query(
      `SELECT COUNT(*) FILTER (WHERE vote = 'up') - COUNT(*) FILTER (WHERE vote = 'down') as up_votes
       FROM post_votes WHERE post_id = $1`,
      [row.post_id]
    );

    const commentResult = await pool.query(
      `SELECT COUNT(*) as count FROM comment WHERE post_id = $1`,
      [row.post_id]
    );

    posts.push({
      id: row.post_id,
      communityId: row.community_id,
      title: row.title,
      textContent: row.text_content,
      createdBy: {
        id: row.author_id,
        name: row.name,
        fullname: row.fullname,
        avatar: row.avatar
      },
      upVotes: parseInt(voteResult.rows[0].up_votes) || 0,
      commentsCount: parseInt(commentResult.rows[0].count) || 0,
      createdAt: row.created_at
    });
  }

  return posts;
};

Post.getTrending = async (limit = 10) => {
  const result = await pool.query(
    `SELECT p.post_id, p.community_id, p.author_id, p.title, p.text_content, p.post_image, p.created_at,
            u.name, u.fullname, u.avatar,
            c.community_name
     FROM post p
     JOIN users u ON p.author_id = u.id
     JOIN community c ON p.community_id = c.community_id
     ORDER BY p.created_at DESC
     LIMIT $1`,
    [limit]
  );

  const posts = [];
  for (const row of result.rows) {
    const voteResult = await pool.query(
      `SELECT COUNT(*) FILTER (WHERE vote = 'up') - COUNT(*) FILTER (WHERE vote = 'down') as up_votes
       FROM post_votes WHERE post_id = $1`,
      [row.post_id]
    );

    const commentResult = await pool.query(
      `SELECT COUNT(*) as count FROM comment WHERE post_id = $1`,
      [row.post_id]
    );

    posts.push({
      id: row.post_id,
      communityId: row.community_id,
      communityName: row.community_name,
      title: row.title,
      textContent: row.text_content.substring(0, 200),
      createdBy: {
        id: row.author_id,
        name: row.name,
        fullname: row.fullname,
        avatar: row.avatar
      },
      upVotes: parseInt(voteResult.rows[0].up_votes) || 0,
      commentsCount: parseInt(commentResult.rows[0].count) || 0,
      createdAt: row.created_at
    });
  }

  return posts;
};

Post.update = async (id, updates) => {
  const { title, textContent, image } = updates;

  const result = await pool.query(
    `UPDATE post SET 
     title = COALESCE($1, title),
     text_content = COALESCE($2, text_content),
     post_image = COALESCE($3, post_image)
     WHERE post_id = $4
     RETURNING post_id, community_id, author_id, title, text_content, post_image, created_at`,
    [title || null, textContent || null, image || null, id]
  );

  if (result.rows.length === 0) return null;

  const post = result.rows[0];
  const voteResult = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE vote = 'up') - COUNT(*) FILTER (WHERE vote = 'down') as up_votes
     FROM post_votes WHERE post_id = $1`,
    [id]
  );

  const commentResult = await pool.query(
    `SELECT COUNT(*) as count FROM comment WHERE post_id = $1`,
    [id]
  );

  return {
    id: post.post_id,
    communityId: post.community_id,
    title: post.title,
    textContent: post.text_content,
    upVotes: parseInt(voteResult.rows[0].up_votes) || 0,
    commentsCount: parseInt(commentResult.rows[0].count) || 0,
    updatedAt: post.created_at
  };
};

Post.delete = async (id) => {
  const result = await pool.query(
    `DELETE FROM post WHERE post_id = $1 RETURNING post_id`,
    [id]
  );

  return result.rowCount > 0;
};

Post.upvote = async (postId, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existingVote = await client.query(
      `SELECT vote FROM post_votes WHERE post_id = $1 AND user_id = $2`,
      [postId, userId]
    );

    if (existingVote.rowCount > 0) {
      const voteType = existingVote.rows[0].vote;
      if (voteType === 'up') {
        await client.query(
          `DELETE FROM post_votes WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query('COMMIT');
        return 'removed';
      } else if (voteType === 'down') {
        await client.query(
          `UPDATE post_votes SET vote = 'up' WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query('COMMIT');
        return 'upvoted';
      }
    } else {
      await client.query(
        `INSERT INTO post_votes (post_id, user_id, vote) VALUES ($1, $2, 'up')`,
        [postId, userId]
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
      `SELECT vote FROM post_votes WHERE post_id = $1 AND user_id = $2`,
      [postId, userId]
    );

    if (existingVote.rowCount > 0) {
      const voteType = existingVote.rows[0].vote;
      if (voteType === 'down') {
        await client.query(
          `DELETE FROM post_votes WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query('COMMIT');
        return 'removed';
      } else if (voteType === 'up') {
        await client.query(
          `UPDATE post_votes SET vote = 'down' WHERE post_id = $1 AND user_id = $2`,
          [postId, userId]
        );
        await client.query('COMMIT');
        return 'downvoted';
      }
    } else {
      await client.query(
        `INSERT INTO post_votes (post_id, user_id, vote) VALUES ($1, $2, 'down')`,
        [postId, userId]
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
    `SELECT vote FROM post_votes WHERE post_id = $1 AND user_id = $2`,
    [postId, userId]
  );

  if (result.rows.length === 0) return null;

  const vote = result.rows[0].vote;
  return vote; // Assuming front-end can handle 'up'/'down' directly, or we can map if needed.
};

Post.addComment = async (postId, userId, textContent) => {
  const result = await pool.query(
    `INSERT INTO comment (post_id, owner_id, text_content)
     VALUES ($1, $2, $3)
     RETURNING comment_id, post_id, owner_id, text_content, created_at`,
    [postId, userId, textContent]
  );

  const comment = result.rows[0];
  return {
    id: comment.comment_id,
    postId: comment.post_id,
    userId: comment.owner_id,
    textContent: comment.text_content,
    createdAt: comment.created_at
  };
};

Post.getComments = async (postId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT c.comment_id, c.post_id, c.owner_id, c.text_content, c.created_at,
            u.name, u.fullname, u.avatar
     FROM comment c
     JOIN users u ON c.owner_id = u.id
     WHERE c.post_id = $1
     ORDER BY c.created_at ASC
     LIMIT $2 OFFSET $3`,
    [postId, limit, offset]
  );

  return result.rows.map(row => ({
    id: row.comment_id,
    postId: row.post_id,
    userId: row.owner_id,
    textContent: row.text_content,
    user: {
      id: row.owner_id,
      name: row.name,
      fullname: row.fullname,
      avatar: row.avatar
    },
    createdAt: row.created_at,
    updatedAt: row.created_at
  }));
};

Post.updateComment = async (commentId, textContent) => {
  const result = await pool.query(
    `UPDATE comment SET text_content = $1 WHERE comment_id = $2
     RETURNING comment_id, post_id, owner_id, text_content, created_at`,
    [textContent, commentId]
  );

  if (result.rows.length === 0) return null;

  const comment = result.rows[0];
  return {
    id: comment.comment_id,
    postId: comment.post_id,
    textContent: comment.text_content,
    updatedAt: comment.created_at
  };
};

Post.deleteComment = async (commentId) => {
  const result = await pool.query(
    `DELETE FROM comment WHERE comment_id = $1 RETURNING comment_id`,
    [commentId]
  );

  return result.rowCount > 0;
};

module.exports = Post;
