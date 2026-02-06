import TrendingPostList from "../../components/forums/post/TrendingPostList";
import CommunitySearchBar from "../../components/forums/community/CommunitySearchBar"
import image from '../../assets/images/default-community.jpeg'
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import './TrendingPage.css';
import CreateCommunityModal from "../../components/forums/community/CreateCommunityModal";
import { communityAPI, postAPI } from "../../services/forumAPI";

export default function TrendingPage() {
    const [openForm, setOpenForm] = useState(false);
    const [communities, setCommunities] = useState([]);
    const [trendingPosts, setTrendingPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMorePosts, setLoadingMorePosts] = useState(false);
    const [loadingMoreCommunities, setLoadingMoreCommunities] = useState(false);
    const [hasMorePosts, setHasMorePosts] = useState(true);
    const [hasMoreCommunities, setHasMoreCommunities] = useState(true);
    const [failedPosts, setFailedPosts] = useState(false);
    const [failedCommunities, setFailedCommunities] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const POSTS_PER_PAGE = 10;
    const COMMUNITIES_PER_PAGE = 10;

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setFailedPosts(false);
                setFailedCommunities(false);
                const [communitiesData, postsData] = await Promise.all([
                    communityAPI.listCommunities(COMMUNITIES_PER_PAGE, null, null),
                    postAPI.getTrendingPosts(POSTS_PER_PAGE, null)
                ]);
                setCommunities(communitiesData);
                setTrendingPosts(postsData);

                if (postsData.length < POSTS_PER_PAGE) setHasMorePosts(false);
                if (communitiesData.length < COMMUNITIES_PER_PAGE) setHasMoreCommunities(false);
            } catch (err) {
                console.error('Error fetching trending data:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    const loadMorePosts = async () => {
        if (loadingMorePosts || !hasMorePosts) return;
        try {
            setLoadingMorePosts(true);
            setFailedPosts(false);
            const lastPost = trendingPosts[trendingPosts.length - 1];
            const before = lastPost ? lastPost.createdAt : null;

            const nextPosts = await postAPI.getTrendingPosts(POSTS_PER_PAGE, before);
            if (nextPosts.length < POSTS_PER_PAGE) {
                setHasMorePosts(false);
            }
            if (nextPosts.length > 0) {
                setTrendingPosts(prev => {
                    const existingIds = new Set(prev.map(p => p.id));
                    const uniqueNew = nextPosts.filter(p => !existingIds.has(p.id));
                    return [...prev, ...uniqueNew];
                });
            }
        } catch (err) {
            console.error('Error loading more posts:', err);
            setFailedPosts(true);
        } finally {
            setLoadingMorePosts(false);
        }
    };

    const loadMoreCommunities = async () => {
        if (loadingMoreCommunities || !hasMoreCommunities) return;
        try {
            setLoadingMoreCommunities(true);
            setFailedCommunities(false);
            const lastComm = communities[communities.length - 1];
            const beforeMembers = lastComm ? lastComm.membersCount : null;
            const beforeId = lastComm ? lastComm.id : null;

            const nextCommunities = await communityAPI.listCommunities(COMMUNITIES_PER_PAGE, beforeMembers, beforeId);
            if (nextCommunities.length < COMMUNITIES_PER_PAGE) {
                setHasMoreCommunities(false);
            }
            if (nextCommunities.length > 0) {
                setCommunities(prev => {
                    const existingIds = new Set(prev.map(c => c.id));
                    const uniqueNew = nextCommunities.filter(c => !existingIds.has(c.id));
                    return [...prev, ...uniqueNew];
                });
            }
        } catch (err) {
            console.error('Error loading more communities:', err);
            setFailedCommunities(true);
        } finally {
            setLoadingMoreCommunities(false);
        }
    };

    useEffect(() => {
        const handleScroll = () => {
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 500) {
                if (!failedPosts) loadMorePosts();
                if (!failedCommunities) loadMoreCommunities();
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [trendingPosts.length, communities.length, hasMorePosts, hasMoreCommunities, loadingMorePosts, loadingMoreCommunities, failedPosts, failedCommunities]);

    function getTopCommunities() {
        return communities;
    }

    const topCommunities = getTopCommunities();

    return (
        <>
            <div className="trending-page-container">
                <div className="trending-page-header">
                    <h1>Community Forum</h1>
                    <div className="subtitle">Connect, discuss, learn with uStudy community</div>
                    <CommunitySearchBar communities={communities} />
                </div>

                {loading ? (
                    <div className="loading-state-container">
                        <div className="subtitle">Loading...</div>
                    </div>
                ) : error ? (
                    <div className="error-state-container">
                        <div className="subtitle" style={{ color: 'red' }}>Error: {error}</div>
                    </div>
                ) : (
                    <div className="trending-page-main">
                        <div className="trending-posts-container">
                            <div className="trending-posts-title">
                                Trending Posts
                            </div>
                            <TrendingPostList trendingPosts={trendingPosts} />
                            {loadingMorePosts && <div className="loading-more">Loading more posts...</div>}
                            {failedPosts && (
                                <div className="load-more-error">
                                    <span>Failed to load more posts.</span>
                                    <button onClick={loadMorePosts}>Retry</button>
                                </div>
                            )}
                        </div>
                        <div className="trending-page-side">
                            <div className="trending-communities">
                                <div className="list-header">
                                    <h2>Popular Communities</h2>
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
                                                <img
                                                    className="trending-community-image"
                                                    src={c.image || image}
                                                    alt={c.name}
                                                    onError={(e) => {
                                                        if (e.target.src !== image) {
                                                            e.target.src = image;
                                                        }
                                                    }}
                                                />
                                            </div>
                                            <div className="trending-community-info">
                                                <div className="trending-community-name"> #{c.name}</div>
                                                <div className="trending-community-description">{c.description}</div>
                                                <div className="trending-community-members-count">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-users w-4 h-4" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><path d="M16 3.128a4 4 0 0 1 0 7.744"></path><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><circle cx="9" cy="7" r="4"></circle></svg>
                                                    <span>{c.membersCount} editors</span>
                                                </div>
                                            </div>
                                        </div>);
                                    })}
                                    {loadingMoreCommunities && <div className="loading-more">Loading more communities...</div>}
                                    {failedCommunities && (
                                        <div className="load-more-error">
                                            <span>Failed to load more.</span>
                                            <button onClick={loadMoreCommunities}>Retry</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            {openForm && <CreateCommunityModal onClose={() => setOpenForm(false)} />}
        </>
    )
}