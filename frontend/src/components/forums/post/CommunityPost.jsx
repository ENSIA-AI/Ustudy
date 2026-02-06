import { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, User } from "lucide-react"
import { getPassedTime } from '../../../../utils/helpers';
import { getServerTime } from '../../../services/apiClient';
import pfpImage from '../../../assets/images/pfp-image.jpeg'
import defaultUserImage from '../../../assets/images/default-user.jpeg'
import { useNavigate } from 'react-router-dom';
import { postAPI } from '../../../services/forumAPI';

import PostMenu from "./PostMenu"
import "./CommunityPost.css";

export default function CommunityPost({ title, textContent, image, createdBy, createdAt, upVotes: initialUpVotes, commentsCount, id, community }) {
    console.log('[DEBUG CommunityPost] id:', id, 'image:', image);
    const post = { title, textContent, image, id, userId: createdBy?.id || createdBy }
    const [upVotes, setUpVotes] = useState(() => initialUpVotes);
    const [userVote, setUserVote] = useState(() => null);
    const [now, setNow] = useState(() => getServerTime());
    const navigate = useNavigate();
    useEffect(() => {
        const timer = setInterval(() => setNow(getServerTime()), 1000 * 60) // Refreshes every minute
        return () => clearInterval(timer);
    }, [])

    function handleUpVote() {
        if (userVote === "up") {
            postAPI.upvotePost(id).then(res => {
                setUpVotes(res.upVotes);
                setUserVote(null);
            }).catch(console.error);
        } else {
            postAPI.upvotePost(id).then(res => {
                setUpVotes(res.upVotes);
                setUserVote("up");
            }).catch(console.error);
        }
    }

    function handleDownVote() {
        if (userVote === "down") {
            postAPI.downvotePost(id).then(res => {
                setUpVotes(res.upVotes);
                setUserVote(null);
            }).catch(console.error);
        } else {
            postAPI.downvotePost(id).then(res => {
                setUpVotes(res.upVotes);
                setUserVote("down");
            }).catch(console.error);
        }
    }

    async function handleDelete() {
        try {
            await postAPI.deletePost(id);
            alert("Post deleted successfully");
            window.location.reload(); // Simple refresh for now
        } catch (err) {
            console.error(err);
            alert("Failed to delete post");
        }
    }

    async function handleReport() {
        if (!window.confirm("Report this post?")) return;
        try {
            await postAPI.reportPost(id);
            alert("Post reported");
        } catch (err) {
            console.error(err);
            alert("Failed to report post");
        }
    }

    function handleEdit() {
        // PostMenu handles the modal opening
    }

    function handleClick(e) {

        if (e.target.closest(".upvote-button") || e.target.closest(".downvote-button") || e.target.closest(".post-options"))
            return;
        navigate(`/forums/posts/${id}`);
    }


    return (
        <div className="post" onClick={handleClick}>
            <div className="post-vote">
                <button className="upvote-button" onClick={handleUpVote}>
                    <svg viewBox="0 0 24 24" fill={userVote === "up" ? "#00d3f3" : "#FFFFFF"} height="15px" width="15px" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M12 3C12.2652 3 12.5196 3.10536 12.7071 3.29289L19.7071 10.2929C20.0976 10.6834 20.0976 11.3166 19.7071 11.7071C19.3166 12.0976 18.6834 12.0976 18.2929 11.7071L13 6.41421V20C13 20.5523 12.5523 21 12 21C11.4477 21 11 20.5523 11 20V6.41421L5.70711 11.7071C5.31658 12.0976 4.68342 12.0976 4.29289 11.7071C3.90237 11.3166 3.90237 10.6834 4.29289 10.2929L11.2929 3.29289C11.4804 3.10536 11.7348 3 12 3Z"></path></svg>
                </button >
                <span className="upvote-count">{upVotes}</span>

                <button className='downvote-button' onClick={handleDownVote}>
                    <svg viewBox="0 0 24 24" fill={userVote === "down" ? "#00d3f3" : "#FFFFFF"} height="15px" width="15px" xmlns="http://www.w3.org/2000/svg"> <path fillRule="evenodd" clipRule="evenodd" d="M12 3C12.5523 3 13 3.44772 13 4V17.5858L18.2929 12.2929C18.6834 11.9024 19.3166 11.9024 19.7071 12.2929C20.0976 12.6834 20.0976 13.3166 19.7071 13.7071L12.7071 20.7071C12.3166 21.0976 11.6834 21.0976 11.2929 20.7071L4.29289 13.7071C3.90237 13.3166 3.90237 12.6834 4.29289 12.2929C4.68342 11.9024 5.31658 11.9024 5.70711 12.2929L11 17.5858V4C11 3.44772 11.4477 3 12 3Z"></path></svg>
                </button>


            </div>
            <div className="post-body">
                <div className="post-header">
                    <div className="creator">
                        <div className="pfp-container">
                            <img
                                className="pfp-image"
                                src={createdBy?.avatar || defaultUserImage}
                                alt={createdBy?.name || "User"}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = defaultUserImage;
                                }}
                            />
                        </div>
                        <div className="user-id">{createdBy?.name || createdBy}</div>
                        <div className="time-passed">{getPassedTime(createdAt, now)}</div>
                    </div>
                    <PostMenu
                        post={post}
                        community={community}
                        onReport={handleReport}
                        onDelete={handleDelete}
                        onSuccess={() => window.location.reload()}
                    />
                </div>
                <div className="post-body">
                    <div className="post-title">{title}</div>
                    <div className="post-text">{textContent}</div>
                    {image && (
                        <div className="post-image-container">
                            <img src={image} alt="Post image" className="post-image" />
                        </div>
                    )}
                </div>
                <div className="post-footer">
                    <div className='comments'>
                        <svg viewBox="0 0 24 24" height="15px" width="15px" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <g clipPath="url(#clip0_429_11233)"> <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.4876 3.36093 14.891 4 16.1272L3 21L7.8728 20C9.10904 20.6391 10.5124 21 12 21Z" stroke="#b9b9b9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"></path> </g> <defs> <clipPath id="clip0_429_11233"> <rect width="24" height="24" fill="white"></rect> </clipPath> </defs> </g></svg>
                        <span>{commentsCount} comments</span>
                    </div>
                </div>
            </div>
        </div>
    )

}