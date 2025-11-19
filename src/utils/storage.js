import communitiesSeed from "../../seeds/forums/communities.json"
import postsSeed from "../../seeds/forums/posts.json";

// LocalStorage Helpers
export const getCommunities = () =>
  JSON.parse(localStorage.getItem("communities")) || [];

export const getPosts = () =>
  JSON.parse(localStorage.getItem("posts")) || [];

export const saveCommunities = (data) => {
  localStorage.setItem("communities", JSON.stringify(data));
};

export const savePosts = (data) => {
  localStorage.setItem("posts", JSON.stringify(data));
};

// Initialize once from seeds
export function initializeData() {
  if (!localStorage.getItem("communities")) {
    saveCommunities(communitiesSeed);
  }
  if (!localStorage.getItem("posts")) {
    savePosts(postsSeed);
  }
}

// CRUD
export function updateCommunity(updatedCommunity) {
  const communities = getCommunities();
  const newList = communities.map((c) =>
    c.id === updatedCommunity.id ? updatedCommunity : c
  );
  saveCommunities(newList);
}

export function deleteCommunity(id) {
  const communities = getCommunities().filter((c) => c.id !== id);
  saveCommunities(communities);

  const posts = getPosts().filter((p) => p.communityId !== id);
  savePosts(posts);
}

export function updatePost(updatedPost) {
  const posts = getPosts();
  const newList = posts.map((p) =>
    p.id === updatedPost.id ? updatedPost : p
  );
  savePosts(newList);
}

export function deletePost(id) {
  savePosts(getPosts().filter((p) => p.id !== id));
}