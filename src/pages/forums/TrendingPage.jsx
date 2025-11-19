import TrendingPostList from "../../components/forums/post/TrendingPostList";
import CommunitySearchBar from "../../components/forums/community/CommunitySearchBar"
import communities from './../../../seeds/forums/communities.json';
import posts from '../../../seeds/forums/posts.json';
import image from '../../assets/images/pfp-image.jpeg'
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Plus } from "lucide-react";
import './TrendingPage.css';
import CreateCommunityModal from "../../components/forums/community/CreateCommunityModal";
export default function TrendingPage(){
    const [openForm, setOpenForm] = useState(false);
    const navigate = useNavigate();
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
    function getTopCommunities(){
        return [...communities].sort((a, b) => b.membersCount - a.membersCount)
    }

        
    const trendingPosts = getTrendingPosts(posts);
    const topCommunities = getTopCommunities(communities);
    return (
        <>
        <div className="trending-page-container">
            <div className="trending-page-header">
                <h1>Community Form</h1>
                <div className="subtitle">Connect, discuss, learn with uStudy community</div>
                <CommunitySearchBar communities={communities}/>
            </div>
            <div className="trending-page-main">
                <div className="trending-posts-container">
                    <div className="trending-posts-title">
                        Trending Posts
                    </div>
                    <TrendingPostList trendingPosts={trendingPosts}/>
                </div>
                <div className="trending-page-side">
                    <div className="trending-communities">
                        <div className="list-header">
                            <h2>popular communities</h2>
                            <button className="create-community-button" 
                                    onClick={() => setOpenForm(true)}>
                                <Plus size={16} />
                                <span>Create</span>
                            </button>
                        </div>
                        <div className="trending-commmunity-list">
                            {topCommunities.map((c) => {
                                return (<div className="trending-community-container" key={c.id} onClick={() => navigate(`/forums/${c.name}`)}>
                                    <div className="community-image-container">
                                        <img className="trending-community-image" src={image} alt="" />
                                    </div>
                                    <div className="trending-community-info">
                                        <div className="trending-community-name"> #{c.name}</div>
                                        <div className="trending-community-description">{c.description}</div>
                                        <div className="trending-community-members-count">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-users w-4 h-4" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><path d="M16 3.128a4 4 0 0 1 0 7.744"></path><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><circle cx="9" cy="7" r="4"></circle></svg>
                                            <span>{c.membersCount} members</span>
                                        </div>
                                    </div>
                                </div>);
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        {openForm && <CreateCommunityModal onClose={() => setOpenForm(false)}/>}
        </>
    )
}