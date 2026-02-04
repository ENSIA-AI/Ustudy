import CommunityPostList from "../../components/forums/post/CommunityPostList";
import PostFormModal from "../../components/forums/post/PostFormModal";
import CreateCommunityModal from "../../components/forums/community/CreateCommunityModal";
import DeleteConfirmModal from "../../components/forums/DeleteConfirmModal";
import { useAuth } from "../../context/AuthContext";
import "./CommunityPage.css"
import { getMonthYear } from "../../../utils/helpers";
import image from "../../assets/images/pfp-image.jpeg";
import { useLoaderData } from "react-router-dom";
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronUp, Pencil, Trash2, ArrowLeft } from "lucide-react";
import { communityAPI } from "../../services/forumAPI";


export default function CommunityPage() {
    const { user } = useAuth();

    const navigate = useNavigate();
    const { community, communityPosts, reportedPosts } = useLoaderData();
    const { id, name, description, createdAt, membersCount, communityRules, communityInterests } = community;

    const isOwner = user && user.id === community.createdBy;

    const [sortOption, setSortOption] = useState("hot");
    const [showCreatePostModal, setShowCreatePostModal] = useState(false);
    const [showEditCommunityModal, setShowEditCommunityModal] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isRulesExpanded, setIsRulesExpanded] = useState(true);
    const [isInterestsExpanded, setIsInterestsExpanded] = useState(true);
    const [isReportsExpanded, setIsReportsExpanded] = useState(true);


    const handleSortChange = (event) => {
        setSortOption(event.target.value);
    };
    const sortedPosts = useMemo(() => {
        const postsCopy = [...communityPosts];
        if (sortOption === "new")
            return postsCopy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        if (sortOption === ("top"))
            return postsCopy.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
        return postsCopy.sort((a, b) => {
            const scoreA = (a.upvotes || 0) + (a.commentsCount || 0);
            const scoreB = (b.upvotes || 0) + (b.commentsCount || 0);
            return scoreB - scoreA;
        });
    }, [sortOption, communityPosts]);
    async function handleDelete() {
        try {
            await communityAPI.deleteCommunity(id);
            navigate("/forums");
        } catch (err) {
            console.error('Error deleting community:', err);
            alert('Failed to delete community: ' + err.message);
            setShowDeleteConfirm(false);
        }
    }

    return (
        <>
            <main className="community-page-container">
                <div
                    onClick={() => navigate(-1)}
                    className="back-button"
                >
                    <ArrowLeft size={18} strokeWidth={2} />
                    <span>Back</span>
                </div>

                <div className="community-page-header">

                    <div className="about-community">
                        <div className="community-image-container">
                            <img className="community-image" src={image} alt="random image" />
                        </div>

                        <div className="community-info">
                            <div className="community-name">
                                #{name}
                            </div>
                            <div className="community-description">
                                {description}
                            </div>
                            <div className="community-additional">
                                <div className="community-members-number">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-users w-4 h-4" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><path d="M16 3.128a4 4 0 0 1 0 7.744"></path><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><circle cx="9" cy="7" r="4"></circle></svg>
                                    <span>{membersCount} members</span>
                                </div>
                                <div className="community-creation-date">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calendar w-4 h-4" ariaHidden="true"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>
                                    <span>Created {getMonthYear(createdAt)}</span>
                                </div>
                            </div>
                        </div>

                    </div>
                    {isOwner && (
                        <div className="community-buttons">
                            <button className="edit-community-button" onClick={() => setShowEditCommunityModal(true)}>
                                <Pencil size={16} stroke="#000000" />
                                <span>Edit</span>
                            </button>
                            <button className="delete-community-button"
                                onClick={() => setShowDeleteConfirm(true)}>
                                <Trash2 size={16} stroke="#000000" />
                                <span>Delete</span>
                            </button>

                        </div>
                    )}
                </div>
                <div className="community-page-body">
                    <div className="community-page-main">
                        <div className="posts-page-buttons">
                            <div className="post-filters">
                                <label className={`filter-button ${sortOption === "hot" && "checked"}`}>
                                    <input
                                        type="radio"
                                        name="sort"
                                        value="hot"
                                        checked={sortOption === "hot"}
                                        onChange={handleSortChange}
                                    />
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={sortOption !== "hot" ? "#FFFFFF" : "#000"} strokeWidth="2" stroke-linecap="round" strokeLinejoin="round" class="lucide lucide-trending-up w-4 h-4 mr-1" ariaHidden="true"><path d="M16 7h6v6"></path><path d="m22 7-8.5 8.5-5-5L2 17"></path></svg>
                                    <span className="filter-label hot">Hot</span>
                                </label>
                                <label className={`filter-button ${sortOption === "new" && "checked"}`}>
                                    <input
                                        type="radio"
                                        name="sort"
                                        value="new"
                                        checked={sortOption === "new"}
                                        onChange={handleSortChange}
                                    />
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={sortOption !== "new" ? "#FFFFFF" : "#000"} stroke-width="2" strokeLinecap="round" strokeLinejoin="round" class="lucide lucide-clock w-4 h-4 mr-1" ariaHidden="true"><path d="M12 6v6l4 2"></path><circle cx="12" cy="12" r="10"></circle></svg>

                                    <span className="filter-label new">New</span>
                                </label>
                                <label className={`filter-button ${sortOption === "top" && "checked"}`}>
                                    <input
                                        type="radio"
                                        name="sort"
                                        value="top"
                                        checked={sortOption === "top"}
                                        onChange={handleSortChange}
                                    />
                                    <span className="filter-label top">Top</span>
                                </label>
                            </div>
                            <button className=" community-buttons create-post-button" onClick={() => setShowCreatePostModal(true)}>
                                Create Post
                            </button>
                        </div>


                        <CommunityPostList communityPosts={sortedPosts} community={community} />
                    </div>


                    <div className="community-page-side">
                        <div className="community-rules-container">
                            <div className="community-rules-title">
                                <button
                                    className="collapse-button"
                                    onClick={() => setIsRulesExpanded(!isRulesExpanded)}
                                    aria-label={isRulesExpanded ? "Collapse" : "Expand"}
                                >
                                    {isRulesExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                </button>
                                <span>Community Rules</span>
                            </div>
                            {isRulesExpanded && (
                                <ol className="community-rules">
                                    {communityRules.map((rule, index) => (<li key={index} className="community-rule"> <span className=""> {index + 1}.</span> {rule}</li>))}
                                </ol>
                            )}
                        </div>
                        <div className="community-interests-container">
                            <div className="community-intrests-title">
                                <button
                                    className="collapse-button"
                                    onClick={() => setIsInterestsExpanded(!isInterestsExpanded)}
                                    aria-label={isInterestsExpanded ? "Collapse" : "Expand"}
                                >
                                    {isInterestsExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                </button>
                                <span>Community interests</span>
                            </div>
                            {isInterestsExpanded && (
                                <div className="community-intrests">
                                    {communityInterests.map((interest, index) => (<div key={index} className="intrest"> {interest} </div>))}
                                </div>
                            )}
                        </div>
                        {isOwner && (
                            <div className="community-reports-container">
                                <div className="community-reports-title">
                                    <button
                                        className="collapse-button"
                                        onClick={() => setIsReportsExpanded(!isReportsExpanded)}
                                        aria-label={isReportsExpanded ? "Collapse" : "Expand"}
                                    >
                                        {isReportsExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                    </button>
                                    <span>Community reports</span>
                                </div>
                                {isReportsExpanded && (
                                    <div className="community-reports">
                                        {reportedPosts.map(post => (
                                            <div className="report-item" key={post.id} onClick={() => navigate(`/forums/posts/${post.id}`)}>
                                                <h4>{post.title}</h4>
                                                <p>{post.textContent.slice(0, 60)}...</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                    </div>
                </div>

            </main>

            {showCreatePostModal && <PostFormModal onClose={() => setShowCreatePostModal(false)} />}
            {showEditCommunityModal && <CreateCommunityModal onClose={() => setShowEditCommunityModal(false)} community={community} />}
            {showDeleteConfirm && (
                <DeleteConfirmModal
                    message={`Are you sure you want to delete the community "${name}"?`}
                    onClose={() => setShowDeleteConfirm(false)}
                    onConfirm={handleDelete}
                />
            )}

        </>
    )
}