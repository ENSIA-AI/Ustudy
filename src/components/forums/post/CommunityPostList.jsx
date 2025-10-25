import CommunityPost from "./CommunityPost";

import './CommunityPostList.css';

export default function CommunityPostList({communityPosts}){
    return(
    <main className="posts-list">
            {communityPosts.map(p => (<CommunityPost key={p.id} {...p}/>))}
    </main>
)

}
    
    
        
    
