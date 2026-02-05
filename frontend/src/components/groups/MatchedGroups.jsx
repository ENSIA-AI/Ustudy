import React, { useEffect, useState, useMemo } from "react";
import "./MatchedGroups.css";
import { groupAPI } from "../../services/groupAPI";
import { getAllUsers } from "../../../seeds/users/users";
import { filterGroups } from "../../../utils/groupFilters";


const MatchedGroups = ({ currentUser, searchQuery = '' }) => {
  const [allMatchedGroups, setAllMatchedGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [membersModalGroup, setMembersModalGroup] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const groups = await groupAPI.getJoinedGroups();
        setAllMatchedGroups(groups);
      } catch (err) {
        console.error("Failed to fetch matched groups:", err);
      }
    };
    fetchGroups();
    setAvailableUsers(getAllUsers());
  }, [currentUser]);

  const matchedGroups = useMemo(() => {
    return filterGroups(allMatchedGroups, searchQuery);
  }, [allMatchedGroups, searchQuery]);

  const handleRemoveFromList = async (groupId) => {
    if (window.confirm("Are you sure you want to leave this group?")) {
      try {
        await groupAPI.leaveGroup(groupId);
        const groups = await groupAPI.getJoinedGroups();
        setAllMatchedGroups(groups);
      } catch (err) {
        console.error("Failed to leave group:", err);
      }
    }
  };

  const openInfoModal = (group) => {
    setSelectedGroup(group);
  };

  const closeInfoModal = () => {
    setSelectedGroup(null);
  };

  const openMembersModal = async (group) => {
    try {
      const updatedGroup = await groupAPI.getGroupById(group.id);
      setMembersModalGroup(updatedGroup || group);
    } catch (err) {
      console.error("Failed to fetch group details:", err);
      setMembersModalGroup(group);
    }
  };

  const closeMembersModal = () => {
    setMembersModalGroup(null);
  };

  const isOwner = (group) => {
    return group.organizer?.id === currentUser;
  };

  if (matchedGroups.length === 0) {
    return (
      <div className="match-panel">
        <div className="match-header">
          <span className="match-title">Matched Groups</span>
        </div>
        <div className="match-empty">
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
    <div className="match-panel">
      <div className="match-header">
        <span className="match-title">Matched Groups</span>
      </div>

      <div className="match-grid">
        {matchedGroups.map((group) => (
          <div className="match-card" key={group.id}>
            <div className="match-card__media">
              <button
                className="match-pill"
                type="button"
                onClick={() => openMembersModal(group)}
              >
                <img
                  src="/members-icon.png"
                  className="match-pill__icon"
                  alt="members"
                />
                {group.members?.length || 0}/{group.size}
              </button>
              <img
                src={group.image}
                className="match-img"
                alt={group.title}
              />
            </div>

            <div className="match-card__body">
              <div className="match-card__content">
                <div className="match-card__top">
                  <h2 className="match-card__title">{group.title}</h2>
                  <div className="match-card__actions">
                    <a
                      href={group.discord_link || group.discordLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="match-btn match-btn--discord"
                      title="Join Discord"
                    >
                      Discord
                    </a>
                    <button
                      type="button"
                      className="match-btn match-btn--icon"
                      onClick={() => openInfoModal(group)}
                      title="View Details"
                    >
                      ℹ️
                    </button>
                  </div>
                </div>

                <div className="match-card__details match-hide-desktop">
                  <div className="match-card__row">
                    <p>
                      <img
                        src="/calendar-date.png"
                        className="match-icon"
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
                        className="match-icon"
                        alt="skill level"
                      />
                      {group.skill_level || group.skillLevel}
                    </p>
                  </div>

                  {Array.isArray(group.tags) && group.tags.length > 0 && (
                    <div className="match-tags">
                      {group.tags.map((tag) => (
                        <span key={tag} className="match-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="match-card__footer match-hide-desktop">
                  <a
                    href={group.discord_link || group.discordLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="match-btn match-btn--ghost"
                  >
                    Join Discord
                  </a>
                  <button
                    type="button"
                    className="match-btn match-btn--danger"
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

      {selectedGroup && (
        <div
          className="match-modal-overlay"
          onClick={(e) => {
            if (e.target.classList.contains('match-modal-overlay')) closeInfoModal();
          }}
        >
          <div className="match-modal">
            <h3>{selectedGroup.title}</h3>

            <div className="match-modal__media">
              <img
                src={selectedGroup.image}
                className="match-modal__img"
                alt={selectedGroup.title}
              />
              <div className="match-modal__pill">
                <img
                  src="/members-icon.png"
                  className="match-pill__icon"
                  alt="members"
                />
                {selectedGroup.members?.length || 0}/{selectedGroup.size}
              </div>
            </div>

            {selectedGroup.description && (
              <div className="match-modal__section">
                <h4>Description</h4>
                <p>{selectedGroup.description}</p>
              </div>
            )}

            <div className="match-modal__section">
              <h4>Details</h4>
              <div className="match-modal__details">
                <p>
                  <img
                    src="/location-pin.png"
                    className="match-icon"
                    alt="location"
                  />
                  <strong>Location:</strong> {selectedGroup.location}
                </p>
                <p>
                  <img
                    src="/calendar-date.png"
                    className="match-icon"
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
                    className="match-icon"
                    alt="skill level"
                  />
                  <strong>Skill Level:</strong> {selectedGroup.skill_level || selectedGroup.skillLevel}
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
              <div className="match-modal__section">
                <h4>Tags</h4>
                <div className="match-modal__tags">
                  {selectedGroup.tags.map((tag) => (
                    <span key={tag} className="match-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="match-modal__actions">
              <a
                href={selectedGroup.discord_link || selectedGroup.discordLink}
                target="_blank"
                rel="noopener noreferrer"
                className="match-btn match-btn--discord"
              >
                Join Discord Server
              </a>
              <button
                type="button"
                className="match-btn match-btn--danger"
                onClick={() => {
                  handleRemoveFromList(selectedGroup.id);
                  closeInfoModal();
                }}
              >
                Remove from List
              </button>
            </div>

            <div className="match-modal__footer">
              <button onClick={closeInfoModal}>Close</button>
            </div>
          </div>
        </div>
      )}

      {membersModalGroup && (
        <div
          className="match-modal-overlay"
          onClick={(e) => {
            if (e.target.classList.contains('match-modal-overlay')) closeMembersModal();
          }}
        >
          <div className="match-modal match-modal--compact">
            <h3>Members - {membersModalGroup.title}</h3>
            <p className="match-member-count">
              {membersModalGroup.members?.length || 0} / {membersModalGroup.size} members
            </p>

            <div className="match-member-list">
              {(membersModalGroup.members || []).map((member) => (
                <div key={member.id} className="match-member-item">
                  <div className="match-member-info">
                    <span className="match-member-name">
                      {member.name || member.id}
                    </span>
                    {membersModalGroup.organizer?.id === member.id && (
                      <span className="match-member-badge">Owner</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="match-modal__footer">
              <button onClick={closeMembersModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MatchedGroups;
