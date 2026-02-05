import React, { useState, useEffect, useMemo } from 'react';
import './GroupCard.css';
import { groupAPI } from "../../services/groupAPI";
import { filterGroups } from '../../../utils/groupFilters';


const GroupCard = ({ currentUser, searchQuery = '' }) => {
  const [allGroups, setAllGroups] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [membersModalGroup, setMembersModalGroup] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationDirection, setAnimationDirection] = useState(null);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const all = await groupAPI.getAllGroups();
        setAllGroups(all);

        const requested = await groupAPI.getRequestedGroups();
        setPendingRequests(requested);

        const joined = await groupAPI.getJoinedGroups();
        const joinedIds = new Set(joined.map(g => g.id));
        setPendingRequests(prev => {
          return requested.filter(g => !joinedIds.has(g.id));
        });
      } catch (err) {
        console.error("Failed to fetch discovery groups:", err);
      }
    };
    fetchGroups();
    setCurrentIndex(0);

    const interval = setInterval(fetchGroups, 5000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const groups = useMemo(() => {
    return filterGroups(allGroups, searchQuery);
  }, [allGroups, searchQuery]);

  useEffect(() => {
    if (groups.length > 0 && currentIndex >= groups.length) {
      setCurrentIndex(0);
    }
  }, [groups, currentIndex]);

  const currentGroup = groups[currentIndex];

  const handleMatch = async () => {
    if (!currentGroup || isAnimating) return;

    setIsAnimating(true);
    setAnimationDirection('match');

    try {
      await groupAPI.joinGroup(currentGroup.id);

      setTimeout(() => {
        const remaining = allGroups.filter(g => g.id !== currentGroup.id);
        setAllGroups(remaining);

        setPendingRequests(prev => {
          if (prev.some(g => g.id === currentGroup.id)) return prev;
          return [...prev, { ...currentGroup }];
        });

        const remainingFiltered = filterGroups(remaining, searchQuery);
        if (remainingFiltered.length > 0) {
          const newIndex = currentIndex < remainingFiltered.length
            ? currentIndex
            : remainingFiltered.length - 1;
          setCurrentIndex(newIndex);
        } else {
          setCurrentIndex(0);
        }

        setIsAnimating(false);
        setAnimationDirection(null);
      }, 500);

    } catch (err) {
      console.error("Failed to join group:", err);
      setIsAnimating(false);
      setAnimationDirection(null);
    }
  };

  const handleCancel = () => {
    if (groups.length > 0 && !isAnimating) {
      setIsAnimating(true);
      setAnimationDirection('skip');

      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % groups.length);
        setIsAnimating(false);
        setAnimationDirection(null);
      }, 500);
    }
  };

  const openMembersModal = async (group) => {
    try {
      const updatedGroup = await groupAPI.getGroupById(group.id);
      setMembersModalGroup(updatedGroup || group);
    } catch (err) {
      setMembersModalGroup(group);
    }
  };

  const closeMembersModal = () => {
    setMembersModalGroup(null);
  };

  const handleCancelRequest = async (group) => {
    try {
      await groupAPI.cancelJoinRequest(group.id);

      setPendingRequests(prev => prev.filter(g => g.id !== group.id));

      const refreshed = await groupAPI.getAllGroups();
      setAllGroups(refreshed);

      if (currentGroup && currentGroup.id === group.id) {
        const refreshedFiltered = filterGroups(refreshed, searchQuery);
        if (refreshedFiltered.length > 0) {
          setCurrentIndex(0);
        }
      }
    } catch (err) {
      console.error("Failed to cancel join request:", err);
    }
  };

  const hasPendingRequestForCurrent =
    currentGroup && pendingRequests.some(g => g.id === currentGroup.id);

  return (
    <div className="group-container">
      {currentGroup ? (
        <>
          <div
            key={currentGroup.id}
            className={`group-card ${isAnimating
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
                {currentGroup.members?.length || 0}/{currentGroup.size}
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
                    {currentGroup.schedule?.days?.join(' & ') || 'TBD'} {currentGroup.schedule?.time || ''}
                  </span>
                </p>
                <p>
                  <img src="/book.png" className="details-pin" alt="skill level" />
                  {currentGroup.skill_level || currentGroup.skillLevel}
                </p>
              </div>

              <div className="group-card-tags">
                {(currentGroup.tags || []).map(tag => (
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
                    Organized by {currentGroup.organizer?.name || 'Unknown'}
                  </p>
                  <p>
                    <img src="/group-rating.png" className="rating-pin" alt="rating" />
                    <span className="group-card-rating">
                      {currentGroup.organizer?.rating || 'N/A'}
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
              disabled={isAnimating || hasPendingRequestForCurrent}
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

      {pendingRequests.length > 0 && (
        <div className="waiting-list">
          <h3 className="section-title">Waiting List</h3>
          <div className="waiting-cards">
            {pendingRequests.map((group) => (
              <div className="waiting-card" key={group.id}>
                <img src={group.image} className="waiting-image" alt={group.title} />
                <div>
                  <h4>{group.title}</h4>
                  <p>{group.location}</p>
                  <p className="waiting-status">Request Pending</p>
                  <button
                    type="button"
                    className="waiting-cancel-btn"
                    onClick={() => handleCancelRequest(group)}
                  >
                    Cancel Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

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
              {membersModalGroup.members?.length || 0} / {membersModalGroup.size} members
            </p>

            <div className="group-card-members-list">
              {(membersModalGroup.members || []).map((member) => (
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
