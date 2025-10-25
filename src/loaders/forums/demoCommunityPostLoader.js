import postsData from "../../../seeds/forums/posts.json";
export async function communityPostLoader({ params }) {
  const { postId } = params;
  const postIdNumber = Number(postId);
  const post = postsData.find(p => p.id === postIdNumber);
  return post;
}
export default communityPostLoader;