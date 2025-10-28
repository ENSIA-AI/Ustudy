import React, { useEffect, useState } from "react";
import "./MatchedGroups.css";
import { getMemberGroups } from "../../../utils/storage";

const MatchedGroups = ({ currentUser }) => {
  const [matchedGroups, setMatchedGroups] = useState([]);

  // Load matched groups where current user is a member
  useEffect(() => {
    const memberGroups = getMemberGroups(currentUser);
    setMatchedGroups(memberGroups);
  }, [currentUser]);

  if (matchedGroups.length === 0) {
    return (
      <div className="no-groups-message">
        <h3>You have no matched groups yet!</h3>
        <p>Join groups from the Discover tab or create your own in the Manage tab.</p>
      </div>
    );
  }

  return (
    <div className="matched-groups-container">
      <h2 className="section-title">Your Matched Groups</h2>
      <div className="matched-groups-grid">
        {matchedGroups.map((group) => (
          <div className="matched-group-card" key={group.id}>
            <img
              src={group.image}
              alt={group.title}
              className="matched-group-image"
            />
            <div className="matched-group-info">
              <h3>{group.title}</h3>
              <p className="matched-group-location">{group.location}</p>

              <div className="matched-group-details">
                <p>
                  <img
                    src="/calendar-date.png"
                    className="details-pin"
                    alt="schedule"
                  />
                  {group.schedule.days.join(" & ")} {group.schedule.time}
                </p>
                <p>
                  <img
                    src="/book.png"
                    className="details-pin"
                    alt="skill level"
                  />
                  {group.skillLevel}
                </p>
              </div>

              <div className="matched-group-tags">
                {group.tags.map(tag => (
                  <span key={tag} className="matched-group-tag">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="matched-group-actions">
                <a 
                  href={group.discordLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="discord-link"
                >
                  Join Discord Server
                </a>
                <div className="group-stats">
                  <span className="member-count">
                    {group.members.length}/{group.size} members
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MatchedGroups;