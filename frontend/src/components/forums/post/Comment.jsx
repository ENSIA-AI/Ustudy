import { useState } from "react"
import PostMenu from "./PostMenu";
import { getPassedTime } from "../../../../utils/helpers";
import EditCommentModal from "./EditCommentModal";
import './Comment.css'
import image from "../../../assets/images/pfp-image.jpeg"

export default function Comment({ createdAt, user, textContent, id, onDelete }) {
    const createdBy = user?.name || user?.fullname || 'Unknown';
    const [upVotes, setUpVotes] = useState(0);
    const [voted, setVoted] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [commentText, setCommentText] = useState(textContent);

    function handleVote() {
        if (voted)
            setUpVotes(v => v - 1)
        else
            setUpVotes(v => v + 1)
        setVoted(state => !state);
    }

    function handleEditClick() {
        setShowEditModal(true);
    }

    function handleSave(newText) {
        setCommentText(newText);
        console.log("Comment updated:", id, newText);
    }

    return (
        <div className="single-comment">
            <div className="comment-head">
                <div className="comment-user">
                    <div className="pfp-container">
                        <img src={image} alt="user profile picture" />
                    </div>
                    <div className="username">
                        {createdBy}
                    </div>
                    <div className="time-passed">
                        {getPassedTime(createdAt, new Date())}
                    </div>
                </div>
                <PostMenu post={{ id, textContent: commentText }} onEdit={handleEditClick} onDelete={onDelete} />

            </div>
            <div className="comment-body">
                {commentText}
            </div>

            {<div className="comment-footer">
                <div className="comment-vote">
                    <button onClick={handleVote}>
                        <svg viewBox="0 0 24 24" fill={!voted ? "#FFF" : "#00d3f3"} xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <path fill-rule="evenodd" clip-rule="evenodd" d="M11.4697 3.46967C11.7626 3.17678 12.2374 3.17678 12.5303 3.46967L18.5303 9.46967C18.8232 9.76256 18.8232 10.2374 18.5303 10.5303C18.2374 10.8232 17.7626 10.8232 17.4697 10.5303L12.75 5.81066L12.75 20C12.75 20.4142 12.4142 20.75 12 20.75C11.5858 20.75 11.25 20.4142 11.25 20L11.25 5.81066L6.53033 10.5303C6.23744 10.8232 5.76256 10.8232 5.46967 10.5303C5.17678 10.2374 5.17678 9.76256 5.46967 9.46967L11.4697 3.46967Z" ></path> </g></svg>
                        <span style={voted ? { color: "#00d3f3" } : {}}>{upVotes}</span> </button>
                </div>
            </div>}
            {showEditModal && (
                <EditCommentModal
                    onClose={() => setShowEditModal(false)}
                    comment={{ textContent: commentText, id }}
                    onSave={handleSave}
                />
            )}
        </div>


    )
}
