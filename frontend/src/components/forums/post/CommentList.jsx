import Comment from "./Comment";
import './CommentList.css'
const postComments = [
  {
    id: 1,
    createdAt: "2025-11-16T21:55:00Z",
    createdBy: "user_123",
    textContent: "This is a great post!",
    actualUpVotes: 12
  },
  {
    id: 2,
    createdAt: "2025-11-16T20:10:00Z",
    createdBy: "user_456",
    textContent: "I really like the idea you're sharing.",
    actualUpVotes: 7
  },
  {
    id: 3,
    createdAt: "2025-11-16T19:30:00Z",
    createdBy: "user_789",
    textContent: "Thanks for the detailed explanation!",
    actualUpVotes: 4
  },
  {
    id: 4,
    createdAt: "2025-11-16T18:45:00Z",
    createdBy: "user_101",
    textContent: "Can you provide more examples?",
    actualUpVotes: 2
  },
  {
    id: 5,
    createdAt: "2025-11-16T17:20:00Z",
    createdBy: "user_202",
    textContent: "Very helpful, appreciate it!",
    actualUpVotes: 9
  }
];

export default function CommentsList(){
    return (
        <div className="comment-list">
            {postComments.map((c) => (<Comment key={c.id} {...c}/>))}
        </div>    
      
    )
}