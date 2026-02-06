const pool = require('../config/db');

const Community = {};








Community.create = async (communityData) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { name, description, image, imageFilename, createdBy, interests, rules } = communityData;

    
    const result = await client.query(
      `INSERT INTO community (community_name, community_description, communinty_image, owner_id, community_members)
       VALUES ($1, $2, $3, $4, 1)
       RETURNING community_id, community_name, community_description, communinty_image, owner_id, created_at, community_members`,
      [name, description, image || '', createdBy]
    );

    const communityId = result.rows[0].community_id;

    
    if (interests && interests.length > 0) {
      for (const interestName of interests) {
        

Community.joinMember = async (communityId, userId) => {
  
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
  
  
  return false;
};

Community.getMembers = async (communityId, limit = 50, offset = 0) => {
  
  return [];
};

module.exports = Community;
