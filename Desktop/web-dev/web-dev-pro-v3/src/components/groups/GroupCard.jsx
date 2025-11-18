import React, { useState, useEffect, useMemo } from 'react';
import './GroupCard.css';
import { getDiscoverableGroups, getPendingRequests, sendJoinRequest, getGroups } from '../../../utils/storage';
import { filterGroups } from '../../../utils/groupFilters';

const GroupCard = ({ currentUser, searchQuery = '' }) => {
  const [allGroups, setAllGroups] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [membersModalGroup, setMembersModalGroup] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationDirection, setAnimationDirection] = useState(null);

  // Load discoverable groups and pending requests on mount and when currentUser changes
  useEffect(() => {
    const discoverableGroups = getDiscoverableGroups(currentUser);
    const pending = getPendingRequests(currentUser);
    setAllGroups(discoverableGroups);
    setPendingRequests(pending);
    setCurrentIndex(0);
  }, [currentUser]);

  // Filter groups based on search query
  const groups = useMemo(() => {
    return filterGroups(allGroups, searchQuery);
  }, [allGroups, searchQuery]);

  // Reset index when filtered groups change
  useEffect(() => {
    if (groups.length > 0 && currentIndex >= groups.length) {
      setCurrentIndex(0);
    }
  }, [groups, currentIndex]);

  const currentGroup = groups[currentIndex];

  // Handle user matching with a group
  const handleMatch = () => {
    if (!currentGroup || isAnimating) return;

    // Start animation
    setIsAnimating(true);
    setAnimationDirection('match');

    // Wait for animation to complete before updating state
    setTimeout(() => {
      // Send join request to the group (updates shared storage)
      sendJoinRequest(currentGroup.id, currentUser);

      // Remove this group from the local list
      const remaining = allGroups.filter(g => g.id !== currentGroup.id);
      setAllGroups(remaining);

      // Add to pending requests
      setPendingRequests(prev => [...prev, currentGroup]);

      // Calculate filtered remaining groups to determine correct index
      const remainingFiltered = filterGroups(remaining, searchQuery);
      
      // Move to next group or show empty state
      if (remainingFiltered.length > 0) {
        const newIndex = currentIndex < remainingFiltered.length 
          ? currentIndex 
          : remainingFiltered.length - 1;
        setCurrentIndex(newIndex);
      } else {
        setCurrentIndex(0);
      }

      // Reset animation state
      setIsAnimating(false);
      setAnimationDirection(null);
    }, 500); // Match animation duration
  };

  const handleCancel = () => {
    if (groups.length > 0 && !isAnimating) {
      // Start animation
      setIsAnimating(true);
      setAnimationDirection('skip');

      // Wait for animation to complete before updating state
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % groups.length);
        setIsAnimating(false);
        setAnimationDirection(null);
      }, 500); // Skip animation duration
    }
  };

  const openMembersModal = (group) => {
    const allGroupsData = getGroups();
    const updatedGroup = allGroupsData.find(g => g.id === group.id);
    setMembersModalGroup(updatedGroup || group);
  };

  const closeMembersModal = () => {
    setMembersModalGroup(null);
  };

  return (
    <div className="group-container">
      {/* ========== Discover Section ========== */}
      {currentGroup ? (
        <>
          <div 
            key={currentGroup.id}
            className={`group-card ${
              isAnimating 
                ? animationDirection === 'match' 
                  ? 'swipe-out-right' 
                  : 'swipe-out-left'
                : ''
            }`}
          >
            <div className="group-card-top">
              <button 
                className="group-members"
                onClick={() => openMembersModal(currentGroup)}
              >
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
            <button 
              className="cancel-button" 
              onClick={handleCancel}
              disabled={isAnimating}
            >
              <img src="/cancel-icon.png" className="control-icon" alt="cancel" />
            </button>
            <button 
              className="match-button" 
              onClick={handleMatch}
              disabled={isAnimating}
            >
              <img src="/match-icon.png" className="control-icon" alt="match" />
            </button>
          </div>
        </>
      ) : (
        <div className="no-groups-message">
          <h3>
            {searchQuery 
              ? `No groups found matching "${searchQuery}"` 
              : 'No more groups to discover!'}
          </h3>
          <p>
            {searchQuery 
              ? 'Try a different search term or check back later for new groups.' 
              : 'Check back later for new groups or create your own in the Manage tab.'}
          </p>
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

      {/* Members Modal (View Only) */}
      {membersModalGroup && (
        <div
          className="group-card-modal-overlay"
          onClick={(e) => {
            if (e.target.classList.contains('group-card-modal-overlay')) closeMembersModal();
          }}
        >
          <div className="group-card-modal-content">
            <h3>Members - {membersModalGroup.title}</h3>
            <p className="group-card-members-count">
              {membersModalGroup.members.length} / {membersModalGroup.size} members
            </p>

            <div className="group-card-members-list">
              {membersModalGroup.members.map((member) => (
                <div key={member.id} className="group-card-member-item">
                  <div className="group-card-member-info">
                    <span className="group-card-member-name">
                      {member.name || member.id}
                    </span>
                    {membersModalGroup.organizer?.id === member.id && (
                      <span className="group-card-owner-badge">Owner</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="group-card-form-actions">
              <button onClick={closeMembersModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupCard;