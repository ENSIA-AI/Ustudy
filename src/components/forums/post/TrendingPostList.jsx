import TrendingPost from './TrendingPost';

import './CommunityPostList.css';

export default function TrendingPostList({trendingPosts}){
    return(
    <main className="posts-list">
            {trendingPosts.map(p => (<TrendingPost key={p.id} {...p}/>))}
    </main>
)

}
    
    
        
    