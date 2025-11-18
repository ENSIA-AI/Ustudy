import postsData from "../../../seeds/forums/posts.json";
export async function communityPostListLoader({ params }) {
  const {communityName} = params;
  const post = postsData.filter(p => p.communityName === communityName);
  return post;
}
export default communityPostListLoader;