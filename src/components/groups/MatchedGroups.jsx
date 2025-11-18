import React, { useEffect, useState, useMemo } from "react";
import "./MatchedGroups.css";
import { getMemberGroups, leaveGroup, getGroups, removeMember } from "../../../utils/storage";
import { getAllUsers } from "../../../seeds/users/users";
import { filterGroups } from "../../../utils/groupFilters";

const MatchedGroups = ({ currentUser, searchQuery = '' }) => {
  const [allMatchedGroups, setAllMatchedGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [membersModalGroup, setMembersModalGroup] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);

  useEffect(() => {
    const memberGroups = getMemberGroups(currentUser);
    setAllMatchedGroups(memberGroups);
    setAvailableUsers(getAllUsers());
  }, [currentUser]);

  // Filter groups based on search query
  const matchedGroups = useMemo(() => {
    return filterGroups(allMatchedGroups, searchQuery);
  }, [allMatchedGroups, searchQuery]);

  const handleRemoveFromList = (groupId) => {
    leaveGroup(groupId, currentUser);
    setAllMatchedGroups(getMemberGroups(currentUser));
  };

  const openInfoModal = (group) => {
    setSelectedGroup(group);
  };

  const closeInfoModal = () => {
    setSelectedGroup(null);
  };

  const openMembersModal = (group) => {
    const allGroupsData = getGroups();
    const updatedGroup = allGroupsData.find(g => g.id === group.id);
    setMembersModalGroup(updatedGroup || group);
  };

  const closeMembersModal = () => {
    setMembersModalGroup(null);
  };

  const isOwner = (group) => {
    return group.organizer?.id === currentUser;
  };

  const handleRemoveMember = (groupId, memberId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      removeMember(groupId, memberId);
      const allGroupsData = getGroups();
      const updatedGroup = allGroupsData.find(g => g.id === groupId);
      setMembersModalGroup(updatedGroup);
      setAllMatchedGroups(getMemberGroups(currentUser));
    }
  };

  if (matchedGroups.length === 0) {
    return (
      <div className="matched-groups-manage-groups">
        <div className="matched-groups-manage-groups-header">
          <span className="matched-groups-manage-header">Matched Groups</span>
        </div>
        <div className="matched-groups-no-groups-message">
          <h3>
            {searchQuery 
              ? `No matched groups found matching "${searchQuery}"` 
              : 'You have no matched groups yet!'}
          </h3>
          <p>
            {searchQuery 
              ? 'Try a different search term or check your matched groups.' 
              : 'Join groups from the Discover tab or create your own in the Manage tab.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="matched-groups-manage-groups">
      <div className="matched-groups-manage-groups-header">
        <span className="matched-groups-manage-header">Matched Groups</span>
      </div>

      <div className="matched-groups-flex">
        {matchedGroups.map((group) => (
          <div className="matched-groups-matched-group-card" key={group.id}>
            <div className="matched-groups-owned-group-card-left">
              <button 
                className="matched-groups-group-members" 
                type="button"
                onClick={() => openMembersModal(group)}
              >
                <img
                  src="/members-icon.png"
                  className="matched-groups-members-icon"
                  alt="members"
                />
                {group.members.length}/{group.size}
              </button>
              <img
                src={group.image}
                className="matched-groups-owned-group-card-image"
                alt={group.title}
              />
            </div>

            <div className="matched-groups-owned-group-card-right">
              <div className="matched-groups-owned-group-card-information">
                <div className="matched-groups-card-header">
                  <h2 className="matched-groups-owned-group-card-title">{group.title}</h2>
                  <div className="matched-groups-card-actions-row">
                    <a
                      href={group.discordLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="matched-groups-discord-btn-small"
                      title="Join Discord"
                    >
                      Discord
                    </a>
                    <button
                      type="button"
                      className="matched-groups-info-btn"
                      onClick={() => openInfoModal(group)}
                      title="View Details"
                    >
                      ℹ️
                    </button>
                  </div>
                </div>

                <div className="matched-groups-owned-group-card-details matched-groups-details-desktop">
                  <div className="matched-groups-owned-group-card-details-row">
                    <p>
                      <img
                        src="/calendar-date.png"
                        className="matched-groups-details-pin"
                        alt="schedule"
                      />
                      {Array.isArray(group.schedule?.days)
                        ? group.schedule.days.join(" & ")
                        : ""}
                      {group.schedule?.time ? ` ${group.schedule.time}` : ""}
                    </p>
                    <p>
                      <img
                        src="/book.png"
                        className="matched-groups-details-pin"
                        alt="skill level"
                      />
                      {group.skillLevel}
                    </p>
                  </div>

                  {Array.isArray(group.tags) && group.tags.length > 0 && (
                    <div className="matched-groups-owned-group-card-tags">
                      {group.tags.map((tag) => (
                        <span key={tag} className="matched-groups-owned-group-card-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="matched-groups-owned-group-card-actions matched-groups-actions-desktop">
                    <a
                      href={group.discordLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="matched-groups-edit-group"
                    >
                      Join Discord
                    </a>
                  <button
                    type="button"
                    className="matched-groups-delete-group"
                    onClick={() => handleRemoveFromList(group.id)}
                  >
                    Remove from List
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Info Modal */}
      {selectedGroup && (
        <div
          className="matched-groups-modal-overlay"
          onClick={(e) => {
            if (e.target.classList.contains('matched-groups-modal-overlay')) closeInfoModal();
          }}
        >
          <div className="matched-groups-modal-content">
            <h3>{selectedGroup.title}</h3>
            
            <div className="matched-groups-modal-image-container">
              <img
                src={selectedGroup.image}
                className="matched-groups-modal-image"
                alt={selectedGroup.title}
              />
              <div className="matched-groups-modal-members">
                <img
                  src="/members-icon.png"
                  className="matched-groups-members-icon"
                  alt="members"
                />
                {selectedGroup.members.length}/{selectedGroup.size}
              </div>
            </div>

            {selectedGroup.description && (
              <div className="matched-groups-modal-section">
                <h4>Description</h4>
                <p>{selectedGroup.description}</p>
              </div>
            )}

            <div className="matched-groups-modal-section">
              <h4>Details</h4>
              <div className="matched-groups-modal-details">
                <p>
                  <img
                    src="/location-pin.png"
                    className="matched-groups-details-pin"
                    alt="location"
                  />
                  <strong>Location:</strong> {selectedGroup.location}
                </p>
                <p>
                  <img
                    src="/calendar-date.png"
                    className="matched-groups-details-pin"
                    alt="schedule"
                  />
                  <strong>Schedule:</strong>{" "}
                  {Array.isArray(selectedGroup.schedule?.days)
                    ? selectedGroup.schedule.days.join(", ")
                    : ""}
                  {selectedGroup.schedule?.time ? ` ${selectedGroup.schedule.time}` : ""}
                </p>
                <p>
                  <img
                    src="/book.png"
                    className="matched-groups-details-pin"
                    alt="skill level"
                  />
                  <strong>Skill Level:</strong> {selectedGroup.skillLevel}
                </p>
                {selectedGroup.organizer && (
                  <p>
                    <strong>Organizer:</strong> {selectedGroup.organizer.name}
                    {selectedGroup.organizer.rating && (
                      <span> ⭐ {selectedGroup.organizer.rating}</span>
                    )}
                  </p>
                )}
              </div>
            </div>

            {Array.isArray(selectedGroup.tags) && selectedGroup.tags.length > 0 && (
              <div className="matched-groups-modal-section">
                <h4>Tags</h4>
                <div className="matched-groups-modal-tags">
                  {selectedGroup.tags.map((tag) => (
                    <span key={tag} className="matched-groups-modal-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="matched-groups-modal-actions">
              <a
                href={selectedGroup.discordLink}
                target="_blank"
                rel="noopener noreferrer"
                className="matched-groups-modal-discord-btn"
              >
                Join Discord Server
              </a>
              <button
                type="button"
                className="matched-groups-modal-remove-btn"
                onClick={() => {
                  handleRemoveFromList(selectedGroup.id);
                  closeInfoModal();
                }}
              >
                Remove from List
              </button>
            </div>

            <div className="matched-groups-form-actions">
              <button onClick={closeInfoModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Members Modal */}
      {membersModalGroup && (
        <div
          className="matched-groups-modal-overlay"
          onClick={(e) => {
            if (e.target.classList.contains('matched-groups-modal-overlay')) closeMembersModal();
          }}
        >
          <div className="matched-groups-modal-content">
            <h3>Members - {membersModalGroup.title}</h3>
            <p className="matched-groups-members-count">
              {membersModalGroup.members.length} / {membersModalGroup.size} members
            </p>

            <div className="matched-groups-members-list">
              {membersModalGroup.members.map((member) => (
                <div key={member.id} className="matched-groups-member-item">
                  <div className="matched-groups-member-info">
                    <span className="matched-groups-member-name">
                      {member.name || member.id}
                    </span>
                    {membersModalGroup.organizer?.id === member.id && (
                      <span className="matched-groups-owner-badge">Owner</span>
                    )}
                  </div>
                  {isOwner(membersModalGroup) && 
                   membersModalGroup.organizer?.id !== member.id && (
                    <button
                      type="button"
                      className="matched-groups-remove-member-btn"
                      onClick={() => handleRemoveMember(membersModalGroup.id, member.id)}
                      title="Remove member"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="matched-groups-form-actions">
              <button onClick={closeMembersModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchedGroups;