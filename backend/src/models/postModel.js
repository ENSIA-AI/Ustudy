const pool = require('../config/db');

const Post = {};

Post.create = async (postData) => {
  const { communityId, createdBy, title, textContent, image, imageFilename } = postData;

  const result = await pool.query(
    `INSERT INTO post (community_id, author_id, title, text_content, post_image)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING post_id, community_id, author_id, title, text_content, post_image, created_at`,
    [communityId, createdBy, title, textContent, image || null]
  );

  await pool.query(
    `UPDATE community 
     SET community_members = (
       SELECT COUNT(DISTINCT author_id) 
       FROM post 
       WHERE community_id = $1
     ) 
     WHERE community_id = $1`,
    [communityId]
  );

  const post = result.rows[0];
  return {
    id: post.post_id,
    communityId: post.community_id,
    title: post.title,
    textContent: post.text_content,
    image: post.post_image,
    upVotes: 0,
    commentsCount: 0,
    createdAt: post.created_at
  };
};

Post.findById = async (id) => {
  const result = await pool.query(
    `SELECT p.post_id, p.community_id, p.author_id, p.title, p.text_content, p.post_image, p.created_at,
            u.name, u.fullname, u.avatar,
            c.owner_id as community_owner_id
     FROM post p
     JOIN users u ON p.author_id = u.id
     JOIN community c ON p.community_id = c.community_id
     WHERE p.post_id = $1`,
    [id]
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
    communityOwnerId: post.community_owner_id,
    title: post.title,
    textContent: post.text_content,
    createdBy: {
      id: post.author_id,
      name: post.name,
      fullname: post.fullname,
      avatar: post.avatar
    },
    image: post.post_image,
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
      image: row.post_image,
      upVotes: parseInt(voteResult.rows[0].up_votes) || 0,
      commentsCount: parseInt(commentResult.rows[0].count) || 0,
      createdAt: row.created_at
    });
  }

  return posts;
};

Post.getTrending = async (limit = 10, before = null) => {
  let query = `
    SELECT p.post_id, p.community_id, p.author_id, p.title, p.text_content, p.post_image, p.created_at,
           u.name, u.fullname, u.avatar,
           c.community_name
    FROM post p
    JOIN users u ON p.author_id = u.id
    JOIN community c ON p.community_id = c.community_id
  `;

  const params = [limit];
  if (before) {
    query += ` WHERE p.created_at < $2`;
    params.push(before);
  }

  query += ` ORDER BY p.created_at DESC LIMIT $1`;

  const result = await pool.query(query, params);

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
      image: row.post_image,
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
    image: post.post_image,
    upVotes: parseInt(voteResult.rows[0].up_votes) || 0,
    commentsCount: parseInt(commentResult.rows[0].count) || 0,
    updatedAt: post.created_at
  };
};

Post.delete = async (id) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Delete comment-related records (reports and votes)
    await client.query(
      `DELETE FROM comment_reports 
       WHERE comment_id IN (SELECT comment_id FROM comment WHERE post_id = $1)`,
      [id]
    );
    await client.query(
      `DELETE FROM comment_votes 
       WHERE comment_id IN (SELECT comment_id FROM comment WHERE post_id = $1)`,
      [id]
    );

    // 2. Delete comments
    await client.query('DELETE FROM comment WHERE post_id = $1', [id]);

    // 3. Delete post-related records (votes and reports)
    await client.query('DELETE FROM post_votes WHERE post_id = $1', [id]);
    await client.query('DELETE FROM post_reports WHERE post_id = $1', [id]);

    // 4. Finally delete the post itself
    const result = await client.query(
      `DELETE FROM post WHERE post_id = $1 RETURNING post_id`,
      [id]
    );

    await client.query('COMMIT');
    return result.rowCount > 0;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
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
  return vote;
};

Post.addComment = async (postId, userId, textContent) => {
  const result = await pool.query(
    `INSERT INTO comment (post_id, owner_id, text_content)
     VALUES ($1, $2, $3)
     RETURNING comment_id, post_id, owner_id, text_content, created_at`,
    [postId, userId, textContent]
  );

  const comment = result.rows[0];

  const userResult = await pool.query(
    `SELECT name, fullname, avatar FROM users WHERE id = $1`,
    [userId]
  );

  const user = userResult.rows[0] || {};

  return {
    id: comment.comment_id,
    postId: comment.post_id,
    userId: comment.owner_id,
    textContent: comment.text_content,
    createdAt: comment.created_at,
    user: {
      id: comment.owner_id,
      name: user.name || 'Anonymous',
      fullname: user.fullname,
      avatar: user.avatar
    }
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

Post.getComment = async (commentId) => {
  const result = await pool.query(
    `SELECT c.comment_id, c.post_id, c.owner_id, c.text_content, c.created_at,
            p.community_id,
            comm.owner_id as community_owner_id,
            u.name as owner_name, u.fullname as owner_fullname
     FROM comment c
     JOIN post p ON c.post_id = p.post_id
     JOIN community comm ON p.community_id = comm.community_id
     JOIN users u ON c.owner_id = u.id
     WHERE c.comment_id = $1`,
    [commentId]
  );

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return {
    id: row.comment_id,
    postId: row.post_id,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    textContent: row.text_content,
    communityId: row.community_id,
    communityOwnerId: row.community_owner_id,
    createdAt: row.created_at
  };
};

Post.upvoteComment = async (commentId, userId) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const existingVote = await client.query(
      `SELECT vote FROM comment_votes WHERE comment_id = $1 AND user_id = $2`,
      [commentId, userId]
    );

    if (existingVote.rowCount > 0) {
      const voteType = existingVote.rows[0].vote;
      if (voteType === 'up') {
        await client.query(
          `DELETE FROM comment_votes WHERE comment_id = $1 AND user_id = $2`,
          [commentId, userId]
        );
        await client.query('COMMIT');
        return 'removed';
      } else {
        await client.query(
          `UPDATE comment_votes SET vote = 'up' WHERE comment_id = $1 AND user_id = $2`,
          [commentId, userId]
        );
        await client.query('COMMIT');
        return 'upvoted';
      }
    } else {
      await client.query(
        `INSERT INTO comment_votes (comment_id, user_id, vote) VALUES ($1, $2, 'up')`,
        [commentId, userId]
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

Post.getCommentVotes = async (commentId) => {
  const result = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE vote = 'up') - COUNT(*) FILTER (WHERE vote = 'down') as votes
     FROM comment_votes WHERE comment_id = $1`,
    [commentId]
  );
  return parseInt(result.rows[0].votes) || 0;
};

Post.getReportsByCommunity = async (communityId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT r.report_id, r.created_by, r.created_at, r.post_id,
            p.title, p.text_content, p.post_image,
            u.name as reporter_name, u.fullname as reporter_fullname, u.avatar as reporter_avatar
     FROM post_reports r
     JOIN post p ON r.post_id = p.post_id
     LEFT JOIN users u ON r.created_by = u.id
     WHERE p.community_id = $1
     ORDER BY r.created_at DESC
     LIMIT $2 OFFSET $3`,
    [communityId, limit, offset]
  );

  return result.rows.map(row => ({
    id: row.report_id,
    type: 'post',
    postId: row.post_id,
    title: row.title,
    textContent: row.text_content,
    createdAt: row.created_at,
    reporter: {
      id: row.created_by,
      name: row.reporter_name,
      fullname: row.reporter_fullname,
      avatar: row.reporter_avatar
    }
  }));
};

Post.getReport = async (reportId) => {
  const result = await pool.query(
    `SELECT r.report_id, r.post_id, p.community_id, c.owner_id as community_owner
     FROM post_reports r
     JOIN post p ON r.post_id = p.post_id
     JOIN community c ON p.community_id = c.community_id
     WHERE r.report_id = $1`,
    [reportId]
  );
  return result.rows[0];
};

Post.deleteReport = async (reportId) => {
  const result = await pool.query(
    `DELETE FROM post_reports WHERE report_id = $1 RETURNING report_id`,
    [reportId]
  );
  return result.rowCount > 0;
};

Post.reportPost = async (postId, userId) => {
  const result = await pool.query(
    `INSERT INTO post_reports (post_id, created_by)
     VALUES ($1, $2)
     RETURNING report_id`,
    [postId, userId]
  );
  return result.rows[0];
};

Post.reportComment = async (commentId, userId) => {
  const result = await pool.query(
    `INSERT INTO comment_reports (comment_id, created_by)
     VALUES ($1, $2)
     RETURNING report_id`,
    [commentId, userId]
  );
  return result.rows[0];
};

Post.getCommentReportsByCommunity = async (communityId, limit = 50, offset = 0) => {
  const result = await pool.query(
    `SELECT r.report_id, r.created_by, r.created_at, r.comment_id,
            c.text_content, 
            p.post_id, p.title as post_title,
            u.name as reporter_name, u.fullname as reporter_fullname, u.avatar as reporter_avatar
     FROM comment_reports r
     JOIN comment c ON r.comment_id = c.comment_id
     JOIN post p ON c.post_id = p.post_id
     LEFT JOIN users u ON r.created_by = u.id
     WHERE p.community_id = $1
     ORDER BY r.created_at DESC
     LIMIT $2 OFFSET $3`,
    [communityId, limit, offset]
  );

  return result.rows.map(row => ({
    id: row.report_id,
    type: 'comment',
    commentId: row.comment_id,
    textContent: row.text_content,
    postId: row.post_id,
    postTitle: row.post_title,
    createdAt: row.created_at,
    reporter: {
      id: row.created_by,
      name: row.reporter_name,
      fullname: row.reporter_fullname,
      avatar: row.reporter_avatar
    }
  }));
};

Post.deleteCommentReport = async (reportId) => {
  const check = await pool.query('SELECT report_id FROM comment_reports WHERE report_id = $1', [reportId]);
  if (check.rows.length === 0) return false;

  const result = await pool.query(
    `DELETE FROM comment_reports WHERE report_id = $1 RETURNING report_id`,
    [reportId]
  );
  return result.rowCount > 0;
};

Post.getCommentReport = async (reportId) => {
  const result = await pool.query(
    `SELECT r.report_id, c.comment_id, p.community_id, comm.owner_id as community_owner
     FROM comment_reports r
     JOIN comment c ON r.comment_id = c.comment_id
     JOIN post p ON c.post_id = p.post_id
     JOIN community comm ON p.community_id = comm.community_id
     WHERE r.report_id = $1`,
    [reportId]
  );
  return result.rows[0];
};

module.exports = Post;
