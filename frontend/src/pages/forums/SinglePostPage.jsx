import { useEffect, useState } from 'react';
import { useLoaderData } from 'react-router-dom';
import { getPassedTime } from '../../../utils/helpers'
import { getServerTime } from '../../services/apiClient'
import defaultUserImage from '../../assets/images/default-user.jpeg'
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

import PostMenu from '../../components/forums/post/PostMenu';
import CommentsList from '../../components/forums/post/CommentList';
import './SinglePostPage.css';
import { communityAPI, postAPI } from '../../services/forumAPI';

export default function SinglePostPage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const post = useLoaderData();
    const [community, setCommunity] = useState(null);
    const [commentText, setCommentText] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const { upVotes: initialUpVotes, image, title, textContent, createdAt, createdBy, commentsCount, communityId, userVote: initialUserVote, id } = post;
    const [upVotes, setUpVotes] = useState(() => initialUpVotes || 0);
    const [userVote, setUserVote] = useState(() => initialUserVote || null);
    const [now, setNow] = useState(() => getServerTime());
    const [refreshComments, setRefreshComments] = useState(0);

    useEffect(() => {
        async function fetchCommunity() {
            if (communityId) {
                try {
                    const communityData = await communityAPI.getCommunity(communityId);
                    setCommunity(communityData);
                } catch (err) {
                    console.error('Error fetching community:', err);
                }
            }
        }
        fetchCommunity();
    }, [communityId]);

    useEffect(() => {
        const interval = setInterval(() => setNow(getServerTime()), 1000 * 60);
        return () => clearInterval(interval);
    }, [])
    function handleChangeComment(e) {
        e.target.style.height = "auto";
        e.target.style.height = e.target.scrollHeight + "px";
    }
    async function handleUpVote() {
        try {
            const result = await postAPI.upvotePost(id);

            if (result.voteStatus === 'upvoted') {
                setUpVotes(prev => prev + 1);
                setUserVote('up');
            } else if (result.voteStatus === 'removed') {
                setUpVotes(prev => prev - 1);
                setUserVote(null);
            }
        } catch (err) {
            console.error('Error upvoting post:', err);
        }
    }

    async function handleDownVote() {
        try {
            const result = await postAPI.downvotePost(id);

            if (result.voteStatus === 'downvoted') {
                if (userVote === 'up') {
                    setUpVotes(prev => prev - 1);
                }
                setUserVote('down');
            } else if (result.voteStatus === 'removed') {
                setUserVote(null);
            }
        } catch (err) {
            console.error('Error downvoting post:', err);
        }
    }

    async function handleCommentSubmit(e) {
        e.preventDefault();
        if (!commentText.trim() || submitting) return;

        try {
            setSubmitting(true);
            await postAPI.addComment(id, commentText);
            setCommentText('');
            setRefreshComments(prev => prev + 1);
            const textarea = e.target.querySelector('textarea');
            if (textarea) {
                textarea.style.height = 'auto';
            }
        } catch (err) {
            console.error('Error posting comment:', err);
            alert('Failed to post comment. Please try again.');
        } finally {
            setSubmitting(false);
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

    async function handleDelete() {
        try {
            await postAPI.deletePost(id);
            alert("Post deleted successfully");
            navigate('/forums', { replace: true });
        } catch (err) {
            console.error('Error deleting post:', err);
            alert("Failed to delete post");
        }
    }

    return (
        <div className="single-post-container">
            <div
                onClick={() => navigate(-1)}
                className="back-button"
            >
                <ArrowLeft size={18} strokeWidth={2} />
                <span>Back</span>
            </div>

            <div className="single-post">
                <div className="post-vote">
                    <button className="upvote-button" onClick={handleUpVote}>
                        <svg viewBox="0 0 24 24" fill={userVote === "up" ? "#00d3f3" : "#FFFFFF"} height="15px" width="15px" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M12 3C12.2652 3 12.5196 3.10536 12.7071 3.29289L19.7071 10.2929C20.0976 10.6834 20.0976 11.3166 19.7071 11.7071C19.3166 12.0976 18.6834 12.0976 18.2929 11.7071L13 6.41421V20C13 20.5523 12.5523 21 12 21C11.4477 21 11 20.5523 11 20V6.41421L5.70711 11.7071C5.31658 12.0976 4.68342 12.0976 4.29289 11.7071C3.90237 11.3166 3.90237 10.6834 4.29289 10.2929L11.2929 3.29289C11.4804 3.10536 11.7348 3 12 3Z"></path></svg>
                    </button >
                    <span className="upvote-count">{upVotes}</span>

                    <button className='downvote-button' onClick={handleDownVote}>
                        <svg viewBox="0 0 24 24" fill={userVote === "down" ? "#00d3f3" : "#FFFFFF"} height="15px" width="15px" xmlns="http://www.w3.org/2000/svg"> <path fillRule="evenodd" clipRule="evenodd" d="M12 3C12.5523 3 13 3.44772 13 4V17.5858L18.2929 12.2929C18.6834 11.9024 19.3166 11.9024 19.7071 12.2929C20.0976 12.6834 20.0976 13.3166 19.7071 13.7071L12.7071 20.7071C12.3166 21.0976 11.6834 21.0976 11.2929 20.7071L4.29289 13.7071C3.90237 13.3166 3.90237 12.6834 4.29289 12.2929C4.68342 11.9024 5.31658 11.9024 5.70711 12.2929L11 17.5858V4C11 3.44772 11.4477 3 12 3Z"></path></svg>
                    </button>

                </div>

                <div className="post-main">
                    <div className="post-part">
                        <div className="post-header">
                            <div className="creator">

                                <div className='community-name'
                                    onClick={() => {
                                        if (community) navigate(`/forums/${community.name}`);
                                    }}>
                                    #{community?.name || 'Loading...'}</div>
                                <div className="user-id"> Posted By  {createdBy?.name || createdBy}</div>
                                <div className="time-passed">{getPassedTime(createdAt, now)}</div>
                            </div>
                            <PostMenu post={{ ...post, userId: createdBy?.id }} community={community} onDelete={handleDelete} onReport={handleReport} />
                        </div>
                        <div className="post-body">
                            <div className="post-title">{title}</div>
                            <div className="post-text">{textContent}</div>
                            {image && !image.includes('default_post.png') && (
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
                        <div className="comments-part">
                            <div className="create-comment">
                                <div className="pfp-container ">
                                    <img
                                        className="pfp-image"
                                        src={user?.avatar || defaultUserImage}
                                        alt=""
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = defaultUserImage;
                                        }}
                                    />
                                </div>
                                <form className="comment-form" onSubmit={handleCommentSubmit}>
                                    <textarea
                                        onChange={(e) => {
                                            handleChangeComment(e);
                                            setCommentText(e.target.value);
                                        }}
                                        value={commentText}
                                        className='comment-input'
                                        name=""
                                        id=""
                                        placeholder='What are your thoughts ?'
                                        disabled={submitting}
                                    ></textarea>
                                    <div className="comment-button-container">
                                        <button type="submit" className='create-comment-button' disabled={submitting || !commentText.trim()}> <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path d="M10.3009 13.6949L20.102 3.89742M10.5795 14.1355L12.8019 18.5804C13.339 19.6545 13.6075 20.1916 13.9458 20.3356C14.2394 20.4606 14.575 20.4379 14.8492 20.2747C15.1651 20.0866 15.3591 19.5183 15.7472 18.3818L19.9463 6.08434C20.2845 5.09409 20.4535 4.59896 20.3378 4.27142C20.2371 3.98648 20.013 3.76234 19.7281 3.66167C19.4005 3.54595 18.9054 3.71502 17.9151 4.05315L5.61763 8.2523C4.48114 8.64037 3.91289 8.83441 3.72478 9.15032C3.56153 9.42447 3.53891 9.76007 3.66389 10.0536C3.80791 10.3919 4.34498 10.6605 5.41912 11.1975L9.86397 13.42C10.041 13.5085 10.1295 13.5527 10.2061 13.6118C10.2742 13.6643 10.3352 13.7253 10.3876 13.7933C10.4468 13.87 10.491 13.9585 10.5795 14.1355Z" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path> </g></svg><span>{submitting ? 'Posting...' : 'Comment'}</span></button>
                                    </div>
                                </form>
                            </div>
                            <CommentsList
                                postId={id}
                                refreshTrigger={refreshComments}
                                currentUserId={user?.id}
                                communityOwnerId={community?.createdBy}
                            />

                        </div>
                    </div>

                </div>

            </div>
        </div>
    )

}