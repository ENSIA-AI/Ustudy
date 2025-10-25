import CommunityPostList from "../../components/forums/post/CommunityPostList";
import "./CommunityPage.css"
import { getMonthYear } from "../../../utils/helpers";
import image from "../../assets/images/pfp-image.jpeg";
import { useLoaderData } from "react-router-dom";


export default function CommunityPage(){
    const {community, communityPosts} = useLoaderData();
    const {id, name, description, createdAt, createdBy, membersCount} = community;

    return(
        <main className="community-page-container">
            <div className="community-page-main">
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
                                    {membersCount} members
                                </div>
                                <div className="community-creation-date">
                                    Created {getMonthYear(createdAt)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <CommunityPostList communityPosts={communityPosts} />
            </div>
            <div className="community-page-side">
                <div className="community-buttons">
                        <button className="create-post-button">
                            Create Post
                        </button>
                        <button className="join-community-button">
                            Join Community
                        </button>
                </div>
            </div>
        </main>
    )
}