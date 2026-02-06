import { communityAPI, postAPI } from "../../services/forumAPI";

export async function communityPostListLoader({ params }) {
  try {
    const { communityName } = params;

    const communities = await communityAPI.listCommunities();
    const community = communities.find(c => c.name === communityName);

    if (!community) {
      throw new Error('Community not found');
    }

    const fullCommunity = await communityAPI.getCommunity(community.id);

    const communityPosts = await postAPI.getPostsByCommunity(community.id);


    let reportedPosts = [];
    try {
      reportedPosts = await communityAPI.getReports(community.id);
    } catch (err) {
      reportedPosts = [];
    }

    const data = {
      communityPosts,
      community: {
        ...fullCommunity,
        communityRules: fullCommunity.communityRules || [],
        communityInterests: fullCommunity.interests || []
      },
      reportedPosts
    };

    return data;
  } catch (error) {
    throw new Response('Failed to load community', { status: 500 });
  }
}

export default communityPostListLoader;