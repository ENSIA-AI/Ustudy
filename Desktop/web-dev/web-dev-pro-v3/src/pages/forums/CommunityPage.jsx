import CommunityPostList from "../../components/forums/post/CommunityPostList";
import PostFormModal from "../../components/forums/post/PostFormModal";

import "./CommunityPage.css"
import { getMonthYear } from "../../../utils/helpers";
import image from "../../assets/images/pfp-image.jpeg";
import { useLoaderData } from "react-router-dom";
import { useState, useMemo } from "react";


export default function CommunityPage(){
    const {community, communityPosts} = useLoaderData();
    const {id, name, description, createdAt, createdBy, membersCount, communityRules, communityInterests} = community;
    const [sortOption, setSortOption] = useState("hot");
    const [showCreateModal, setShowCreateModal] = useState(() => false);
    

    const handleSortChange = (event) => {
        setSortOption(event.target.value);
    };
    const sortedPosts = useMemo(() => {
        const postsCopy = [...communityPosts];
        if(sortOption === "new")
            return postsCopy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        if (sortOption === ("top"))
            return postsCopy.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
        return postsCopy.sort((a, b) => {
            const scoreA = (a.upvotes || 0) + (a.commentsCount || 0);
            const scoreB = (b.upvotes || 0) + (b.commentsCount || 0);
            return scoreB - scoreA;
            });
        }, [sortOption, communityPosts]);

    return(
        <>
        <main className="community-page-container">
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
                         <button className=" community-buttons create-post-button" onClick={() => setShowCreateModal(true)}>
                            Create Post
                        </button>
                    </div>
                   
                    
                <CommunityPostList communityPosts={sortedPosts} />
                </div>
              
                 
                <div className="community-page-side">
                    
                
                    <div className="community-rules-container">
                        <div className="community-rules-title">
                            Community Rules 
                        </div>
                        <ol className="community-rules">
                            {communityRules.map((rule, index) => (<li  key={index} className="community-rule"> <span className=""> {index + 1}.</span> {rule}</li>) )}
                            
                        </ol>
                    </div>
                    <div className="community-interests-container">
                        <div className="community-intrests-title">
                            Community interests
                        </div>
                        <div className="community-intrests">
                            {communityInterests.map((interest, index) => (<div className="intrest"> {interest} </div>))}
                        </div>
                        
                    </div>
                </div>
            </div>
            
        </main>
       
       {showCreateModal && <PostFormModal onClose={() => setShowCreateModal(false)}/>}
        
        </>
    )
}