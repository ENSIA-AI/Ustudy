import {useEffect, useState} from 'react';
import { ArrowUp, ArrowDown, User } from "lucide-react"
import { useLoaderData } from 'react-router-dom';
import {getPassedTime} from '../../../utils/helpers'
import pfpImage from './../../assets/images/pfp-image.jpeg'
import { useNavigate } from 'react-router-dom';

import PostMenu from '../../components/forums/post/PostMenu';
import CommentsList from '../../components/forums/post/CommentList';
import './SinglePostPage.css';


export default function SinglePostPage(){
    const navigate = useNavigate();
    const {actualUpVotes, image, id, title, textContent, createdAt, postedBy, commentsCount, communityName  } = useLoaderData();
    const [upVotes, setUpVotes] = useState(() => actualUpVotes);
    const [userVote, setUserVote] = useState(() => null);
    const [now, setNow] = useState(() => new Date);
    useEffect(() => {
        const interval = setInterval(() => setNow(new Date), 1000 * 60 * 3); //refreshes the actual time every 3 minutes
        return clearInterval(interval);
    }, [])
    function handleChangeComment(e) {
        e.target.style.height = "auto";
        e.target.style.height = e.target.scrollHeight + "px";
    }
    function handleUpVote(){
        if(userVote === "up"){
            setUpVotes(upVotes - 1);
            setUserVote(null);
        }
        else{
            setUpVotes(upVotes + 1);
            setUserVote("up")
        }
    }
    function handleDownVote(){
        if(userVote === "down"){
            setUserVote(null);
        }
        else{
            if(userVote === "up")
                setUpVotes(upVotes - 1);
            setUserVote("down");
        }
    }
    
    return (
        <div className="single-post-container">
            <div className="single-post">
                <div className="post-vote">
                        <button className="upvote-button"  onClick={handleUpVote}>
                            <svg viewBox="0 0 24 24" fill={userVote === "up" ? "#00d3f3": "#FFFFFF"} height="15px" width="15px" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M12 3C12.2652 3 12.5196 3.10536 12.7071 3.29289L19.7071 10.2929C20.0976 10.6834 20.0976 11.3166 19.7071 11.7071C19.3166 12.0976 18.6834 12.0976 18.2929 11.7071L13 6.41421V20C13 20.5523 12.5523 21 12 21C11.4477 21 11 20.5523 11 20V6.41421L5.70711 11.7071C5.31658 12.0976 4.68342 12.0976 4.29289 11.7071C3.90237 11.3166 3.90237 10.6834 4.29289 10.2929L11.2929 3.29289C11.4804 3.10536 11.7348 3 12 3Z"></path></svg>
                        </button >
                            <span className="upvote-count">{upVotes}</span>

                        <button className='downvote-button' onClick={handleDownVote}>
                        <svg viewBox="0 0 24 24" fill={userVote === "down" ? "#00d3f3": "#FFFFFF"} height="15px" width="15px" xmlns="http://www.w3.org/2000/svg"> <path fillRule="evenodd" clipRule="evenodd" d="M12 3C12.5523 3 13 3.44772 13 4V17.5858L18.2929 12.2929C18.6834 11.9024 19.3166 11.9024 19.7071 12.2929C20.0976 12.6834 20.0976 13.3166 19.7071 13.7071L12.7071 20.7071C12.3166 21.0976 11.6834 21.0976 11.2929 20.7071L4.29289 13.7071C3.90237 13.3166 3.90237 12.6834 4.29289 12.2929C4.68342 11.9024 5.31658 11.9024 5.70711 12.2929L11 17.5858V4C11 3.44772 11.4477 3 12 3Z"></path></svg>
                        </button>
                        
                        
                </div>
                
                <div className="post-main">
                    <div className="post-part">
                        <div className="post-header">
                            <div className="creator">
                                
                                <div className='community-name' 
                                    onClick={() => {
                                    navigate(`/forums/${communityName}`);}}>
                                        #{communityName}</div>
                                <div className="user-id"> Posted By {postedBy}</div>
                                <div className="time-passed">{getPassedTime(createdAt, now)}</div>
                            </div>
                            <PostMenu/>
                        </div>
                        <div className="post-body">
                            <div className="post-title">{title}</div>
                            <div className="post-text">{textContent}</div>
                        </div>
                        <div className="post-footer">
                            <div className='comments'>
                                <svg viewBox="0 0 24 24" height="15px" width="15px" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <g clipPath="url(#clip0_429_11233)"> <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.4876 3.36093 14.891 4 16.1272L3 21L7.8728 20C9.10904 20.6391 10.5124 21 12 21Z" stroke="#b9b9b9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"></path> </g> <defs> <clipPath id="clip0_429_11233"> <rect width="24" height="24" fill="white"></rect> </clipPath> </defs> </g></svg>
                                <span>{commentsCount} commntes</span>
                            </div>
                        </div>
                         <div className="comments-part">
                            <div className="create-comment">
                                <div className="pfp-container ">
                                    <img className="pfp-image" src={pfpImage} alt="" />
                                </div>
                                <form className="comment-form">
                                    <textarea onChange={handleChangeComment} className='comment-input' name="" id="" placeholder='What are your thoughts ?'></textarea>
                                    <div className="comment-button-container">
                                    <button className='create-comment-button'>Comment</button>
                                    </div>
                                </form>
                            </div>
                            <CommentsList/>


                        </div>
                    </div>

                </div>
               
            </div>
        </div>
    )
    
}