import { postAPI } from "../../services/forumAPI";

export async function singlePostLoader({ params }) {
  try {
    const { postId } = params;
    const post = await postAPI.getPost(postId);

    if (!post) {
      throw new Response('Post not found', { status: 404 });
    }

    return post;
  } catch (error) {
    console.error('Error loading post:', error);
    throw new Response('Failed to load post', { status: 500 });
  }
}

export default singlePostLoader;