import {useEffect, useState} from 'react';
import { useLoaderData } from "react-router-dom";
import {getPassedTime} from '../../../../utils/helpers';
import "./CommunityPost.css";


export default function CommunityPost(){
    let postData = useLoaderData();
    const [now, setNow] = useState(() => new Date);
    useEffect(() => {
        setInterval(() => setNow(new Date), 1000 * 60 * 3) //refreshes the actual time every 3 minutes
    }, [])
    const {title, textContent, postedBy, createdAt} = postData;
    return (
        <div className="post">
            <div className="post-header">
                <div className="user-id">{postedBy}</div>
                <div className="time-passed">{getPassedTime(createdAt, now)}</div>
            </div>
            <div className="post-body">
                <div className="post-title">{title}</div>
                <div className="post-text-content">{textContent}</div>
            </div>
            <div className="post-footer">
                <input type="radio" name="vote" value="up" id="vote-up" />
                <input type="radio" name="vote" value="down" id="vote-down" />
                <button>comments</button>
            </div>
        </div>
    )
    
}