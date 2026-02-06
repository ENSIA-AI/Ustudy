import CommunityPost from "./CommunityPost";

import './CommunityPostList.css';

export default function CommunityPostList({ communityPosts, community }) {
    return (
        <main className="posts-list">
            {communityPosts.map(p => (<CommunityPost key={p.id} {...p} community={community} />))}
        </main>
    )

}

