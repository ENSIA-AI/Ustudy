import { useState, useEffect } from 'react';
import { getPassedTime } from '../../../../utils/helpers';
import { getServerTime } from '../../../services/apiClient';
import pfpImage from '../../../assets/images/pfp-image.jpeg';
import defaultUserImage from '../../../assets/images/default-user.jpeg';
import PostMenu from './PostMenu';
import EditCommentModal from './EditCommentModal';
import { postAPI } from '../../../services/forumAPI';
import './Comment.css';

export default function Comment({
    id,
    ownerId,
    ownerName,
    ownerAvatar,
    textContent,
    createdAt,
    upvotes = 0,
    onDelete,
    currentUserId,
    communityOwnerId
}) {
    const [now, setNow] = useState(() => getServerTime());
    const [votes, setVotes] = useState(() => upvotes);
    const [hasVoted, setHasVoted] = useState(false);
    const [commentText, setCommentText] = useState(textContent);
    const [showEditModal, setShowEditModal] = useState(false);

    const isOwner = currentUserId === ownerId;
    const isCommunityAdmin = currentUserId === communityOwnerId;

    useEffect(() => {
        const interval = setInterval(() => setNow(getServerTime()), 1000 * 60);
        return () => clearInterval(interval);
    }, []);

    async function handleUpVote() {
        try {
            const result = await postAPI.upvoteComment(id);
            setVotes(result.votes);
            setHasVoted(result.voteStatus === 'upvoted');
        } catch (err) {
            console.error("Failed to upvote:", err);
            if (hasVoted) {
                setVotes(votes - 1);
                setHasVoted(false);
            } else {
                setVotes(votes + 1);
                setHasVoted(true);
            }
        }
    }

    async function handleReport() {
        if (!window.confirm("Report this comment?")) return;
        try {
            await postAPI.reportComment(id);
            alert("Comment reported");
        } catch (err) {
            console.error(err);
            alert("Failed to report comment");
        }
    }

    async function handleDelete() {
        if (!window.confirm("Delete this comment?")) return;
        try {
            await postAPI.deleteComment(id);
            if (onDelete) onDelete();
        } catch (err) {
            console.error(err);
            alert(err.message || "Failed to delete comment");
        }
    }

    function handleSave(updatedText) {
        setCommentText(updatedText);
        alert("Comment updated");
    }

    return (
        <div className="single-comment">
            <div className="comment-head">
                <div className="comment-user">
                    <div className="pfp-container">
                        <img
                            className="pfp-image"
                            src={ownerAvatar || defaultUserImage}
                            alt="user avatar"
                            style={{ width: '30px', height: '30px', borderRadius: '50%' }}
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = defaultUserImage;
                            }}
                        />
                    </div>
                    <div className="user-id">{ownerName || 'Anonymous'}</div>
                    <div className="time-passed">{getPassedTime(createdAt, now)}</div>
                </div>
                <PostMenu
                    post={{ id, textContent: commentText }}
                    onDelete={(isOwner || isCommunityAdmin) ? handleDelete : null}
                    onReport={handleReport}
                    onEdit={(isOwner || isCommunityAdmin) ? () => setShowEditModal(true) : null}
                    showEdit={isOwner || isCommunityAdmin}
                    showDelete={isOwner || isCommunityAdmin}
                    showReport={!isOwner && !isCommunityAdmin}
                />
            </div>
            <div className="comment-body">
                {commentText}
            </div>

            {showEditModal && (
                <EditCommentModal
                    comment={{ id, textContent: commentText }}
                    onClose={() => setShowEditModal(false)}
                    onSave={handleSave}
                />
            )}
            <div className="comment-footer">
                <div className="comment-vote">
                    <button onClick={handleUpVote}>
                        <svg viewBox="0 0 24 24" fill={hasVoted ? "#00d3f3" : "currentColor"} xmlns="http://www.w3.org/2000/svg">
                            <path fillRule="evenodd" clipRule="evenodd" d="M12 3C12.2652 3 12.5196 3.10536 12.7071 3.29289L19.7071 10.2929C20.0976 10.6834 20.0976 11.3166 19.7071 11.7071C19.3166 12.0976 18.6834 12.0976 18.2929 11.7071L13 6.41421V20C13 20.5523 12.5523 21 12 21C11.4477 21 11 20.5523 11 20V6.41421L5.70711 11.7071C5.31658 12.0976 4.68342 12.0976 4.29289 11.7071C3.90237 11.3166 3.90237 10.6834 4.29289 10.2929L11.2929 3.29289C11.4804 3.10536 11.7348 3 12 3Z"></path>
                        </svg>
                        <span>{votes}</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
