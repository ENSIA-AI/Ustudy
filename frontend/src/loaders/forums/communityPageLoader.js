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
    console.log('[DEBUG Loader] communityPosts:', communityPosts);

    
    
  }
}

export default communityPostListLoader;