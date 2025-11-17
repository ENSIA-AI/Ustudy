import { useState } from "react"
import PostMenu from "./PostMenu";
import { getPassedTime } from "../../../../utils/helpers";
import './Comment.css'
import image from "./../../../assets/images/pfp-image.jpeg"

export default function Comment({createdAt, createdBy, textContent, actualUpVotes}){
    const [upVotes, setUpVotes] = useState(actualUpVotes);
    const [voted, setVoted] = useState(false);
    function handleVote(){
        if(voted)
            setUpVotes(v => v - 1)
        else 
            setUpVotes (v => v + 1)
        setVoted(state => !state);
    }
    return(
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
                <PostMenu/>
                
            </div>
            <div className="comment-body">
                {textContent}
            </div>
            
            {<div className="comment-footer">
                <div className="comment-vote">
                    <button onClick={handleVote}>vote <span>{upVotes}</span> </button>
                    
                </div>
            </div>}
        </div>
         

    )
}