import React, { useState, useEffect } from 'react';
import './GroupCard.css';
import { getDiscoverableGroups, getPendingRequests, sendJoinRequest } from '../../../utils/storage';

const GroupCard = ({ currentUser }) => {
  const [groups, setGroups] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingRequests, setPendingRequests] = useState([]);

  // Load discoverable groups and pending requests on mount and when currentUser changes
  useEffect(() => {
    const discoverableGroups = getDiscoverableGroups(currentUser);
    const pending = getPendingRequests(currentUser);
    setGroups(discoverableGroups);
    setPendingRequests(pending);
    setCurrentIndex(0);
  }, [currentUser]);

  const currentGroup = groups[currentIndex];

  // Handle user matching with a group
  const handleMatch = () => {
    if (!currentGroup) return;

    // Send join request to the group
    sendJoinRequest(currentGroup.id, currentUser);

    // Remove this group from discover instantly
    const remaining = groups.filter((g, idx) => idx !== currentIndex);
    setGroups(remaining);

    // Add to pending requests
    setPendingRequests(prev => [...prev, currentGroup]);

    // Move to next available
    if (remaining.length > 0) {
      setCurrentIndex(currentIndex % remaining.length);
    } else {
      setCurrentIndex(0);
    }
  };

  const handleCancel = () => {
    if (groups.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % groups.length);
    }
  };

  return (
    <div className="group-container">
      {/* ========== Discover Section ========== */}
      {currentGroup ? (
        <>
          <div className="group-card">
            <div className="group-card-top">
              <button className="group-members">
                <img src="/members-icon.png" className="members-icon" alt="members" />
                {currentGroup.members.length}/{currentGroup.size}
              </button>
              <img
                src={currentGroup.image}
                className="group-card-image"
                alt={currentGroup.title}
              />
            </div>

            <div className="group-card-information">
              <h2 className="group-card-title">{currentGroup.title}</h2>
              <p className="group-card-description">{currentGroup.description}</p>

              <div className="group-card-details">
                <p className="details">
                  <img src="/location-pin.png" className="details-pin" alt="location" />
                  {currentGroup.location}
                </p>
                <p>
                  <img src="/calendar-date.png" className="details-pin" alt="schedule" />
                  <span>
                    {currentGroup.schedule.days.join(' & ')} {currentGroup.schedule.time}
                  </span>
                </p>
                <p>
                  <img src="/book.png" className="details-pin" alt="skill level" />
                  {currentGroup.skillLevel}
                </p>
              </div>

              <div className="group-card-tags">
                {currentGroup.tags.map(tag => (
                  <button key={tag} className="group-card-tag">
                    {tag}
                  </button>
                ))}
              </div>

              <hr color="grey" />

              <div className="group-card-organizer">
                <img
                  src="/default-organizer-profil-image.jpg"
                  className="organizer-profile-image"
                  alt="organizer"
                />
                <div>
                  <p className="organizer-name">
                    Organized by {currentGroup.organizer.name}
                  </p>
                  <p>
                    <img src="/group-rating.png" className="rating-pin" alt="rating" />
                    <span className="group-card-rating">
                      {currentGroup.organizer.rating}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="group-card-actions">
            <button className="cancel-button" onClick={handleCancel}>
              <img src="/cancel-icon.png" className="control-icon" alt="cancel" />
            </button>
            <button className="match-button" onClick={handleMatch}>
              <img src="/match-icon.png" className="control-icon" alt="match" />
            </button>
          </div>
        </>
      ) : (
        <div className="no-groups-message">
          <h3>No more groups to discover!</h3>
          <p>Check back later for new groups or create your own in the Manage tab.</p>
        </div>
      )}

      {/* ========== Waiting List Section ========== */}
      {pendingRequests.length > 0 && (
        <div className="waiting-list">
          <h3 className="section-title">Waiting List</h3>
          <div className="waiting-cards">
            {pendingRequests.map((group, index) => (
              <div className="waiting-card" key={index}>
                <img src={group.image} className="waiting-image" alt={group.title} />
                <div>
                  <h4>{group.title}</h4>
                  <p>{group.location}</p>
                  <p className="waiting-status">Request Pending</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupCard;