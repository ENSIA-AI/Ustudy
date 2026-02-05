import React, { useEffect, useMemo, useState } from 'react';
import './GroupSearchResults.css';
import { filterGroups, applyGroupFilters } from '../../../utils/groupFilters';
import { daysOfWeek } from '../../../seeds/groups/groups';
import { getAllTags } from '../../../seeds/tags/tags';
import { groupAPI } from "../../services/groupAPI";


const hourOptions = Array.from({ length: 12 }, (_, idx) => idx + 1);
const minuteOptions = [0, 15, 30, 45];

const GroupSearchResults = ({
  currentUser,
  searchQuery,
  filters,
  setFilters,
  defaultFilters,
  onExit
}) => {
  const [allGroups, setAllGroups] = useState([]);
  const [tagSearch, setTagSearch] = useState('');
  const [availableTags, setAvailableTags] = useState(() => getAllTags());
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [processingGroupId, setProcessingGroupId] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const groups = await groupAPI.getAllGroups();
        setAllGroups(groups);
      } catch (err) {
        console.error("Failed to fetch groups", err);
      }
    };
    fetchGroups();
  }, []);

  useEffect(() => {
    setAvailableTags(getAllTags());
  }, []);

  const filteredTags = useMemo(() => {
    if (!tagSearch.trim()) return availableTags;
    const query = tagSearch.toLowerCase();
    return availableTags.filter((tag) => tag.toLowerCase().includes(query));
  }, [availableTags, tagSearch]);

  const results = useMemo(() => {
    const searchMatches = filterGroups(allGroups, searchQuery);
    return applyGroupFilters(searchMatches, filters);
  }, [allGroups, searchQuery, filters]);

  const toggleFilterValue = (key, value) => {
    setFilters((prev) => {
      const currentList = prev[key] || [];
      const exists = currentList.includes(value);
      return {
        ...prev,
        [key]: exists
          ? currentList.filter((item) => item !== value)
          : [...currentList, value]
      };
    });
  };

  const updateFilterValue = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const updateTimeRange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      timeRange: {
        ...(prev.timeRange || defaultFilters.timeRange),
        [field]: value
      }
    }));
  };

  const handleMaxRatingChange = (value) => {
    setFilters((prev) => {
      const min = prev.minRating ? parseFloat(prev.minRating) : null;
      const max = value ? parseFloat(value) : null;
      if (min && max && max < min) {
        return { ...prev, maxRating: prev.minRating };
      }
      return { ...prev, maxRating: value };
    });
  };

  const clearFilters = () => {
    setFilters({ ...defaultFilters });
    setTagSearch('');
  };

  const refreshGroups = async () => {
    try {
      const groups = await groupAPI.getAllGroups();
      setAllGroups(groups);
    } catch (err) {
      console.error(err);
    }
  };

  const openMembersModal = async (groupId) => {
    try {
      const latest = await groupAPI.getGroupById(groupId);
      if (latest) {
        setSelectedGroup(latest);
      }
    } catch (err) {
      console.error("Failed to fetch group details:", err);
      const fallback = allGroups.find((g) => g.id === groupId);
      if (fallback) setSelectedGroup(fallback);
    }
  };

  const closeMembersModal = () => setSelectedGroup(null);

  const isOwner = (group) => group.organizer?.id === currentUser;
  const isMember = (group) =>
    Array.isArray(group.members) &&
    group.members.some((member) => member.id === currentUser);

  const hasPendingRequest = (group) =>
    pendingRequests.includes(group.id);

  const isFull = (group) => {
    const capacity = parseInt(group.size, 10);
    if (Number.isNaN(capacity)) return false;
    return (group.members?.length || 0) >= capacity;
  };

  const getRequestLabel = (group) => {
    if (isOwner(group)) return 'Your Group';
    if (isMember(group)) return 'Already Joined';
    if (hasPendingRequest(group)) return 'Request Sent';
    if (isFull(group)) return 'Group Full';
    return processingGroupId === group.id ? 'Sending...' : 'Request to Join';
  };

  const canRequest = (group) =>
    !isOwner(group) &&
    !isMember(group) &&
    !hasPendingRequest(group) &&
    !isFull(group) &&
    processingGroupId !== group.id;

  const handleSendRequest = async (groupId) => {
    try {
      setProcessingGroupId(groupId);
      await groupAPI.joinGroup(groupId);

      setAllGroups(prev => prev.filter(g => g.id !== groupId));

      setPendingRequests((prev) =>
        prev.includes(groupId) ? prev : [...prev, groupId]
      );
    } catch (err) {
      console.error("Failed to join:", err);
    } finally {
      setProcessingGroupId(null);
    }
  };

  const handleCancelRequest = async (groupId) => {
    try {
      await groupAPI.cancelJoinRequest(groupId);
      setPendingRequests((prev) => prev.filter((id) => id !== groupId));

      const refreshed = await groupAPI.getAllGroups();
      setAllGroups(refreshed);
    } catch (err) {
      console.error("Failed to cancel join request:", err);
    }
  };

  const timeRange = filters?.timeRange || defaultFilters.timeRange;

  return (
    <section className="search-results-page">
      <div className="search-results-header">
        <div>
          <h2>Search Results</h2>
          <p>
            {results.length} group{results.length === 1 ? '' : 's'} found
            {searchQuery ? ` for "${searchQuery}"` : ''}
          </p>
        </div>
        <button type="button" className="search-back-tabs" onClick={onExit}>
          Back to Tabs
        </button>
      </div>

      <div className="search-filters">
        <div className="filter-card">
          <div className="filter-card-header">
            <div>
              <h4>Meeting Days</h4>
              <span>Select one or more preferred days</span>
            </div>
            <button type="button" className="filter-clear" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
          <div className="filter-chip-group wrap">
            {daysOfWeek.map((day) => (
              <button
                key={day}
                type="button"
                className={`filter-chip ${filters?.days?.includes(day) ? 'selected' : ''
                  }`}
                onClick={() => toggleFilterValue('days', day)}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-card">
          <div className="filter-card-header">
            <div>
              <h4>Tags</h4>
              <span>Match topics, skills, or interests</span>
            </div>
          </div>
          <input
            type="text"
            className="tag-search-input"
            placeholder="Search tags..."
            value={tagSearch}
            onChange={(e) => setTagSearch(e.target.value)}
          />
          <div className="filter-chip-group tags">
            {filteredTags.length === 0 ? (
              <p className="filter-empty-state">No tags found.</p>
            ) : (
              filteredTags.slice(0, 40).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`filter-chip ${filters?.tags?.includes(tag) ? 'selected' : ''
                    }`}
                  onClick={() => toggleFilterValue('tags', tag)}
                >
                  {tag}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="filter-card rating-time-grid">
          <label className="filter-field">
            <span>Minimum Rating</span>
            <select
              value={filters?.minRating || ''}
              onChange={(e) => updateFilterValue('minRating', e.target.value)}
            >
              <option value="">Any</option>
              <option value="3">3.0+</option>
              <option value="3.5">3.5+</option>
              <option value="4">4.0+</option>
              <option value="4.5">4.5+</option>
            </select>
          </label>

          <label className="filter-field">
            <span>Maximum Rating</span>
            <select
              value={filters?.maxRating || ''}
              onChange={(e) => handleMaxRatingChange(e.target.value)}
            >
              <option value="">Any</option>
              <option value="3.5">Up to 3.5</option>
              <option value="4">Up to 4.0</option>
              <option value="4.5">Up to 4.5</option>
              <option value="5">Up to 5.0</option>
            </select>
          </label>

          <div className="filter-field time-range-field">
            <span>Meeting Time</span>
            <div className="time-picker-row">
              <div className="time-picker">
                <label>Start</label>
                <div className="time-picker-controls">
                  <select
                    value={timeRange.startHour}
                    onChange={(e) => updateTimeRange('startHour', e.target.value)}
                  >
                    <option value="">Hour</option>
                    {hourOptions.map((hour) => (
                      <option key={hour} value={hour}>{hour}</option>
                    ))}
                  </select>
                  <span className="time-separator">:</span>
                  <select
                    value={timeRange.startMinute}
                    onChange={(e) => updateTimeRange('startMinute', e.target.value)}
                  >
                    <option value="">00</option>
                    {minuteOptions.map((minute) => (
                      <option key={minute} value={minute}>
                        {minute.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                  <select
                    value={timeRange.startAmPm}
                    onChange={(e) => updateTimeRange('startAmPm', e.target.value)}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>

              <div className="time-picker">
                <label>End</label>
                <div className="time-picker-controls">
                  <select
                    value={timeRange.endHour}
                    onChange={(e) => updateTimeRange('endHour', e.target.value)}
                  >
                    <option value="">Hour</option>
                    {hourOptions.map((hour) => (
                      <option key={hour} value={hour}>{hour}</option>
                    ))}
                  </select>
                  <span className="time-separator">:</span>
                  <select
                    value={timeRange.endMinute}
                    onChange={(e) => updateTimeRange('endMinute', e.target.value)}
                  >
                    <option value="">00</option>
                    {minuteOptions.map((minute) => (
                      <option key={minute} value={minute}>
                        {minute.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                  <select
                    value={timeRange.endAmPm}
                    onChange={(e) => updateTimeRange('endAmPm', e.target.value)}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="search-results-grid">
        {results.length === 0 ? (
          <div className="search-results-empty">
            <h3>No groups found.</h3>
            <p>Try adjusting your filters or search query.</p>
          </div>
        ) : (
          results.map((group) => (
            <article key={group.id} className="search-result-card">
              <div>
                <div className="search-result-image">
                  <img src={group.image} alt={group.title} />
                </div>
                <div className="search-result-body">
                  <div className="search-result-header">
                    <h3>{group.title}</h3>
                    {group.organizer?.rating && (
                      <span className="search-result-rating">
                        ⭐ {group.organizer.rating}
                      </span>
                    )}
                  </div>
                  <p className="search-result-description">{group.description}</p>
                  <div className="search-result-details">
                    <p>
                      <strong>Location:</strong> {group.location || 'TBA'}
                    </p>
                    <p>
                      <strong>Schedule:</strong>{' '}
                      {Array.isArray(group.schedule?.days)
                        ? group.schedule.days.join(', ')
                        : 'Flexible'}
                      {group.schedule?.time ? ` • ${group.schedule.time}` : ''}
                    </p>
                  </div>
                  <div className="search-result-tags">
                    {(group.tags || []).slice(0, 6).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="search-result-actions">
                <button
                  type="button"
                  className="search-members-btn"
                  onClick={() => openMembersModal(group.id)}
                >
                  Members
                </button>
                {hasPendingRequest(group) ? (
                  <button
                    type="button"
                    className="search-cancel-btn"
                    onClick={() => handleCancelRequest(group.id)}
                  >
                    Cancel Request
                  </button>
                ) : (
                  <button
                    type="button"
                    className="search-request-btn"
                    disabled={!canRequest(group)}
                    onClick={() => handleSendRequest(group.id)}
                  >
                    {getRequestLabel(group)}
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      {selectedGroup && (
        <div
          className="search-members-modal-overlay"
          onClick={(e) => {
            if (e.target.classList.contains('search-members-modal-overlay')) {
              closeMembersModal();
            }
          }}
        >
          <div className="search-members-modal">
            <div className="search-members-modal-header">
              <h3>{selectedGroup.title}</h3>
              <p>
                {selectedGroup.members?.length || 0} / {selectedGroup.size || '?'} members
              </p>
            </div>
            <div className="search-members-list">
              {(selectedGroup.members || []).map((member) => (
                <div key={member.id} className="search-members-item">
                  <span>{member.name || member.id}</span>
                  {selectedGroup.organizer?.id === member.id && (
                    <span className="search-owner-badge">Owner</span>
                  )}
                  {member.id === currentUser && (
                    <span className="search-self-badge">You</span>
                  )}
                </div>
              ))}
              {(selectedGroup.members || []).length === 0 && (
                <p className="filter-empty-state">No members yet.</p>
              )}
            </div>
            <button type="button" className="search-modal-close-btn" onClick={closeMembersModal}>
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default GroupSearchResults;
