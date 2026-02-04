import { communityAPI, postAPI } from "../../services/forumAPI";

export async function communityPostListLoader({ params }) {
  try {
    const { communityName } = params;
    
    // First, get all communities to find the one matching the name
    const communities = await communityAPI.listCommunities();
    const community = communities.find(c => c.name === communityName);
    
    if (!community) {
      throw new Error('Community not found');
    }
    
    // Fetch the full community details
    const fullCommunity = await communityAPI.getCommunity(community.id);
    
    // Fetch posts for this community
    const communityPosts = await postAPI.getPostsByCommunity(community.id);
    
    // For now, reportedPosts will be an empty array since the backend
    // doesn't currently have a reported posts endpoint
    const reportedPosts = [];
    
    const data = { 
      communityPosts, 
      community: {
        ...fullCommunity,
        // Add default values for fields used in the UI that might not be in the API response
        communityRules: fullCommunity.communityRules || [],
        communityInterests: fullCommunity.interests || []
      }, 
      reportedPosts 
    };
    
    return data;
  } catch (error) {
    console.error('Error loading community data:', error);
    throw new Response('Failed to load community', { status: 500 });
  }
}

export default communityPostListLoader;