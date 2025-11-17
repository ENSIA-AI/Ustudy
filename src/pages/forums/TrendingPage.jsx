import TrendingPostList from "../../components/forums/post/TrendingPostList";
import CommunitySearchBar from "../../components/forums/community/CommunitySearchBar"
import communities from './../../../seeds/forums/communities.json';
import posts from '../../../seeds/forums/posts.json';
import './TrendingPage.css';
export default function TrendingPage(){
    function getTrendingPosts(posts) {
    const now = new Date();

    return posts
        .map(post => {
        const createdAt = new Date(post.createdAt);
        const daysSincePost = Math.floor((now - createdAt) / (1000 * 60 * 60 * 24));

        const upvoteScore = post.actualUpVotes * 3;
        const commentScore = post.commentsCount * 5;
        const recencyBoost = Math.max(0, 100 - daysSincePost);

        const score = upvoteScore + commentScore + recencyBoost;

        return { ...post, score };
        })
        .sort((a, b) => b.score - a.score);
    }
    const trendingPosts = getTrendingPosts(posts);
    return (
        

        <div className="trending-page-container">
            <div className="trending-page-header">
                <h1>Community form</h1>
                <div>Connect discuss, learn with uStudy communityS</div>
                <CommunitySearchBar communities={communities}/>
            </div>
            <div className="trending-page-main">
                <div className="trending-posts-container">
                    <div className="trending-posts-title">
                        Trending Posts
                    </div>
                    <TrendingPostList trendingPosts={trendingPosts}/>
                </div>
                <div className="trending-communities-list">
                    <div className="list-head">
                        <h2>popular communties</h2>
                        <button className="create-community-button">
                            Create
                        </button>
                    </div>
                
                </div>
            </div>
        </div>
    )
}