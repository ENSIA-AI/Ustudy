import postsData from "../../../seeds/forums/posts.json";
import communitiesData from "../../../seeds/forums/communities.json";

export async function communityPostListLoader({ params }) {
  const {communityName} = params;
  const community = communitiesData.find(c => c.name === communityName);
  const communityPosts = postsData.filter(p => p.communityName === communityName);
  const reportedPosts = communityPosts.filter(p => community.reportedPosts.includes(p.id));
  const data = {communityPosts, community, reportedPosts}
  return data;
}
export default communityPostListLoader;