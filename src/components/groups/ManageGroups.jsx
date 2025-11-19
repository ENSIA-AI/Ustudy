import React, { useState, useEffect, useMemo } from 'react';
import { skillLevels, daysOfWeek } from '../../../seeds/groups/groups';
import { getAllTags, addTag, initializeTags } from '../../../seeds/tags/tags';
import { 
  getOwnedGroups, 
  addGroup, 
  updateGroup, 
  deleteGroup, 
  acceptJoinRequest, 
  refuseJoinRequest,
  getGroups,
  removeMember,
  addMember
} from '../../../utils/storage';
import { getAllUsers } from '../../../seeds/users/users';
import { filterGroups } from '../../../utils/groupFilters';
import './ManageGroups.css'

export default function ManageGroups({ currentUser, searchQuery = '' }) {
  const DEFAULT_IMAGE = '/default-group.jpg';
  const DEFAULT_DISCORD = 'https://discord.gg';

  const [allGroups, setAllGroups] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blankForm());
  const [showRequestsFor, setShowRequestsFor] = useState(null);
  const [confirmDeleteFor, setConfirmDeleteFor] = useState(null);
  const [membersModalGroup, setMembersModalGroup] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUserToAdd, setSelectedUserToAdd] = useState('');
  const [errors, setErrors] = useState({});
  const [availableTags, setAvailableTags] = useState([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [tagSearchQuery, setTagSearchQuery] = useState('');
  const DESCRIPTION_MAX_LENGTH = 500;

  // Initialize tags and load available tags
  useEffect(() => {
    initializeTags();
    setAvailableTags(getAllTags());
    setAvailableUsers(getAllUsers());
  }, []);

  // Load groups owned by current user
  useEffect(() => {
    const ownedGroups = getOwnedGroups(currentUser);
    setAllGroups(ownedGroups);
  }, [currentUser]);

  // Filter groups based on search query
  const groups = useMemo(() => {
    return filterGroups(allGroups, searchQuery);
  }, [allGroups, searchQuery]);

  function blankForm() {
    return {
      title: '',
      description: '',
      size: 10,
      location: '',
      schedule: { 
        days: [], 
        startHour: 7, 
        startMinute: 0, 
        startAmPm: 'PM',
        endHour: 9, 
        endMinute: 0, 
        endAmPm: 'PM',
        time: '' 
      },
      skillLevel: skillLevels?.[0] ?? 'Beginner',
      tags: [],
      image: '',
      discordLink: '',
      deployed: false,
    };
  }

  const resetForm = () => {
    setForm(blankForm());
    setEditingId(null);
  };

  const openCreate = () => {
    resetForm();
    setErrors({});
    setNewTagInput('');
    setTagSearchQuery('');
    setShowForm(true);
  };

  const openEdit = (group) => {
    // Parse existing time format (e.g., "7-9 PM", "10 AM-12 PM", "7 PM-9 PM")
    let startHour = 7;
    let startMinute = 0;
    let startAmPm = 'PM';
    let endHour = 9;
    let endMinute = 0;
    let endAmPm = 'PM';
    
    if (group.schedule?.time) {
      const timeStr = group.schedule.time.trim();
      // Try to match formats like "7-9 PM", "10 AM-12 PM", "7 PM-9 PM"
      const patterns = [
        /(\d+)\s*(AM|PM)?\s*-\s*(\d+)\s*(AM|PM)/i,  // "7-9 PM" or "10 AM-12 PM"
        /(\d+)\s*(AM|PM)\s*-\s*(\d+)\s*(AM|PM)/i,   // "7 PM-9 PM"
      ];
      
      for (const pattern of patterns) {
        const match = timeStr.match(pattern);
        if (match) {
          startHour = parseInt(match[1]) || 7;
          startAmPm = (match[2] || match[4] || 'PM').toUpperCase();
          endHour = parseInt(match[3]) || 9;
          endAmPm = (match[4] || 'PM').toUpperCase();
          break;
        }
      }
    } else if (group.schedule?.startHour !== undefined) {
      // Use stored hour/minute/amPm values if available
      startHour = group.schedule.startHour || 7;
      startMinute = group.schedule.startMinute || 0;
      startAmPm = group.schedule.startAmPm || 'PM';
      endHour = group.schedule.endHour || 9;
      endMinute = group.schedule.endMinute || 0;
      endAmPm = group.schedule.endAmPm || 'PM';
    }
    
    setForm({ 
      ...group, 
      schedule: { 
        ...group.schedule, 
        startHour,
        startMinute,
        startAmPm,
        endHour,
        endMinute,
        endAmPm
      }
    });
    setEditingId(group.id);
    setErrors({});
    setNewTagInput('');
    setTagSearchQuery('');
    setShowForm(true);
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Title validation: not empty and unique
    if (!form.title || form.title.trim() === '') {
      newErrors.title = 'Title is required';
    } else {
      const existingGroup = getGroups().find(
        g => g.title.toLowerCase().trim() === form.title.toLowerCase().trim() && g.id !== editingId
      );
      if (existingGroup) {
        newErrors.title = 'A group with this title already exists';
      }
    }
    
    // Description validation: character limit
    if (form.description && form.description.length > DESCRIPTION_MAX_LENGTH) {
      newErrors.description = `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less`;
    }
    
    // Location validation: not empty
    if (!form.location || form.location.trim() === '') {
      newErrors.location = 'Location is required';
    }
    
    // Tags validation: at least one required
    if (!form.tags || form.tags.length === 0) {
      newErrors.tags = 'At least one tag must be selected';
    }
    
    // Time validation: times are always set from dropdowns, so no validation needed
    
    // Days validation: at least one day required
    if (!form.schedule.days || form.schedule.days.length === 0) {
      newErrors.days = 'At least one meeting day must be selected';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatTime = (startHour, startMinute, startAmPm, endHour, endMinute, endAmPm) => {
    const formatSingleTime = (hour, minute, amPm) => {
      const minuteStr = minute === 0 ? '' : `:${minute.toString().padStart(2, '0')}`;
      return `${hour}${minuteStr} ${amPm}`;
    };
    
    return `${formatSingleTime(startHour, startMinute, startAmPm)}-${formatSingleTime(endHour, endMinute, endAmPm)}`;
  };

  const createOrUpdate = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Add any new tags to the tags system
    const processedTags = form.tags.map(tag => {
      // If it's a new tag (not in available tags), add it
      const normalizedTag = tag.trim();
      const exists = availableTags.some(t => t.toLowerCase() === normalizedTag.toLowerCase());
      if (!exists) {
        return addTag(normalizedTag);
      }
      return tag;
    });
    
    // Update available tags list
    setAvailableTags(getAllTags());
    
    // Format time string from hour/minute/amPm values
    const timeString = formatTime(
      form.schedule.startHour,
      form.schedule.startMinute,
      form.schedule.startAmPm,
      form.schedule.endHour,
      form.schedule.endMinute,
      form.schedule.endAmPm
    );
    
    const safeGroup = {
      title: form.title.trim(),
      description: form.description.trim(),
      size: form.size,
      location: form.location.trim(),
      schedule: {
        days: form.schedule.days,
        time: timeString,
        startHour: form.schedule.startHour,
        startMinute: form.schedule.startMinute,
        startAmPm: form.schedule.startAmPm,
        endHour: form.schedule.endHour,
        endMinute: form.schedule.endMinute,
        endAmPm: form.schedule.endAmPm
      },
      skillLevel: form.skillLevel,
      tags: processedTags,
      image: form.image || DEFAULT_IMAGE,
      discordLink: form.discordLink || DEFAULT_DISCORD,
      deployed: form.deployed,
      status: form.deployed ? 'Discover' : 'Private'
    };

    if (editingId) {
      updateGroup(editingId, safeGroup, currentUser);
    } else {
      addGroup(safeGroup, currentUser);
    }
    
    // Refresh groups
    setAllGroups(getOwnedGroups(currentUser));
    setShowForm(false);
    resetForm();
    setErrors({});
  };

  const askDelete = (group) => setConfirmDeleteFor(group);
  const confirmDelete = () => {
    deleteGroup(confirmDeleteFor.id);
    setAllGroups(getOwnedGroups(currentUser));
    setConfirmDeleteFor(null);
  };
  const cancelDelete = () => setConfirmDeleteFor(null);

  const toggleTag = (tag) => {
    setForm((prev) => {
      const normalizedTag = tag.trim();
      const tagExists = prev.tags.some(t => t.toLowerCase() === normalizedTag.toLowerCase());
      return {
        ...prev,
        tags: tagExists
          ? prev.tags.filter((t) => t.toLowerCase() !== normalizedTag.toLowerCase())
          : [...prev.tags, normalizedTag],
      };
    });
    if (errors.tags) setErrors({ ...errors, tags: '' });
  };

  const addNewTag = () => {
    const trimmedTag = newTagInput.trim();
    if (trimmedTag && !form.tags.some(t => t.toLowerCase() === trimmedTag.toLowerCase())) {
      toggleTag(trimmedTag);
      setNewTagInput('');
    }
  };

  const filteredTags = useMemo(() => {
    if (!tagSearchQuery.trim()) {
      return availableTags;
    }
    return availableTags.filter(tag => 
      tag.toLowerCase().includes(tagSearchQuery.toLowerCase())
    );
  }, [availableTags, tagSearchQuery]);

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        days: prev.schedule.days.includes(day)
          ? prev.schedule.days.filter((d) => d !== day)
          : [...prev.schedule.days, day],
      },
    }));
  };

  const deployGroup = (id) => {
    updateGroup(id, { deployed: true, status: 'Discover' });
    setAllGroups(getOwnedGroups(currentUser));
  };

  const undeployGroup = (id) => {
    updateGroup(id, { deployed: false, status: 'Private' });
    setAllGroups(getOwnedGroups(currentUser));
  };

  const openRequests = (group) => setShowRequestsFor(group);
  const closeRequests = () => setShowRequestsFor(null);

  const acceptRequest = (groupId, requesterId) => {
    acceptJoinRequest(groupId, requesterId);
    // Refresh the requests modal with updated data
    const allGroupsData = getGroups();
    const updatedGroup = allGroupsData.find(g => g.id === groupId);
    setShowRequestsFor(updatedGroup);
    setAllGroups(getOwnedGroups(currentUser));
  };

  const refuseRequest = (groupId, requesterId) => {
    refuseJoinRequest(groupId, requesterId);
    // Refresh the requests modal with updated data
    const allGroupsData = getGroups();
    const updatedGroup = allGroupsData.find(g => g.id === groupId);
    setShowRequestsFor(updatedGroup);
    setAllGroups(getOwnedGroups(currentUser));
  };

  const openMembersModal = (group) => {
    const allGroupsData = getGroups();
    const updatedGroup = allGroupsData.find(g => g.id === group.id);
    setMembersModalGroup(updatedGroup || group);
    setSelectedUserToAdd('');
  };

  const closeMembersModal = () => {
    setMembersModalGroup(null);
    setSelectedUserToAdd('');
  };

  const handleRemoveMember = (groupId, memberId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      removeMember(groupId, memberId);
      const allGroupsData = getGroups();
      const updatedGroup = allGroupsData.find(g => g.id === groupId);
      setMembersModalGroup(updatedGroup);
      setAllGroups(getOwnedGroups(currentUser));
    }
  };

  const handleAddMember = () => {
    if (!selectedUserToAdd) return;
    
    const user = availableUsers.find(u => u.id === selectedUserToAdd);
    if (!user) return;

    if (membersModalGroup.members.length >= membersModalGroup.size) {
      alert('Group is full!');
      return;
    }

    if (membersModalGroup.members.some(m => m.id === selectedUserToAdd)) {
      alert('User is already a member!');
      return;
    }

    addMember(membersModalGroup.id, user.id, user.name);
    const allGroupsData = getGroups();
    const updatedGroup = allGroupsData.find(g => g.id === membersModalGroup.id);
    setMembersModalGroup(updatedGroup);
    setAllGroups(getOwnedGroups(currentUser));
    setSelectedUserToAdd('');
  };

  return (
    <div className="manage-groups">
      <div className="manage-groups-header">
         <span className='manage-header'>Owned Groups</span>
        <button className="create-group" onClick={openCreate}>Create New Group</button>
      </div>

      {groups.length === 0 && (
        <p className="empty">
          {searchQuery 
            ? `No groups found matching "${searchQuery}"` 
            : 'No groups created yet.'}
        </p>
      )}

      <div className="owned-groups-list">
        {groups.map((group) => (
          <div className="owned-group-card" key={group.id}>
            <div className='owned-group-card-left'>
              <button 
                className="group-members"
                onClick={() => openMembersModal(group)}
              >
                <img src="/members-icon.png" className="members-icon" alt="members" />
                {group.members.length}/{group.size}
              </button>
              <img
                src={group.image}
                className="owned-group-card-image"
                alt={group.title}
              />
            </div>
            <div className='owned-group-card-right'>
              <div className="owned-group-card-information">
                <h2 className="owned-group-card-title">{group.title}</h2>
                <div className="discord-link">
                  <span>Status: {group.status}</span>
                  <a 
                    href={group.discordLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                  >
                    Join Discord Server
                  </a>
                </div>
                <div className="owned-group-card-actions">
                  <button onClick={() => openEdit(group)} className='edit-group'>Edit</button>
                  <button onClick={() => askDelete(group)} className='delete-group'>Delete</button>
                  {!group.deployed ? (
                    <button onClick={() => deployGroup(group.id)} className='deploy-group'>Deploy</button>
                  ) : (
                    <button onClick={() => undeployGroup(group.id)} className='deploy-group'>Undeploy</button>
                  )}
                  <button onClick={() => openRequests(group)} className='manage-requests'>
                    Requests ({group.joinRequests?.length || 0})
                  </button>
                </div>              
              </div>      
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Group Modal */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'modal-overlay') setShowForm(false);
          }}
        >
          <div className="modal-content">
            <h3>{editingId ? 'Edit Group' : 'Create Group'}</h3>

            <form onSubmit={createOrUpdate}>
              <label>
                Title *
                <input
                  className={`group-input ${errors.title ? 'input-error' : ''}`}
                  value={form.title}
                  onChange={(e) => {
                    setForm({ ...form, title: e.target.value });
                    if (errors.title) setErrors({ ...errors, title: '' });
                  }}
                  required
                />
                {errors.title && <span className="error-message">{errors.title}</span>}
              </label>

              <label>
                Description ({form.description.length}/{DESCRIPTION_MAX_LENGTH})
                <textarea
                  className={`group-input ${errors.description ? 'input-error' : ''}`}
                  value={form.description}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= DESCRIPTION_MAX_LENGTH) {
                      setForm({ ...form, description: value });
                      if (errors.description) setErrors({ ...errors, description: '' });
                    }
                  }}
                  maxLength={DESCRIPTION_MAX_LENGTH}
                  rows={4}
                />
                {errors.description && <span className="error-message">{errors.description}</span>}
              </label>

              <label>
                Size
                <input
                  className='group-input'
                  type="number"
                  min="1"
                  value={form.size}
                  onChange={(e) =>
                    setForm({ ...form, size: parseInt(e.target.value) })
                  }
                  required
                />
              </label>

              <label>
                Location *
                <input
                  className={`group-input ${errors.location ? 'input-error' : ''}`}
                  value={form.location}
                  onChange={(e) => {
                    setForm({ ...form, location: e.target.value });
                    if (errors.location) setErrors({ ...errors, location: '' });
                  }}
                  required
                />
                {errors.location && <span className="error-message">{errors.location}</span>}
              </label>

              <label>
                Skill Level
                <select
                  className='group-input'
                  value={form.skillLevel}
                  onChange={(e) =>
                    setForm({ ...form, skillLevel: e.target.value })
                  }
                >
                  {skillLevels.map((lvl) => (
                    <option key={lvl}>{lvl}</option>
                  ))}
                </select>
              </label>

              <label>
                Discord Link
                <input
                  className='group-input'
                  value={form.discordLink}
                  onChange={(e) =>
                    setForm({ ...form, discordLink: e.target.value })
                  }
                />
              </label>

              <label>
                Image URL
                <input
                  className='group-input'
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </label>

              <div className="schedule-time-container">
                <h4>Schedule Time *</h4>
                <div className="time-inputs">
                  <label>
                    Start Time
                    <div className="time-picker">
                      <select
                        className="group-input time-select"
                        value={form.schedule.startHour}
                        onChange={(e) => setForm({
                          ...form,
                          schedule: { ...form.schedule, startHour: parseInt(e.target.value) }
                        })}
                      >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(hour => (
                          <option key={hour} value={hour}>{hour}</option>
                        ))}
                      </select>
                      <span className="time-colon">:</span>
                      <select
                        className="group-input time-select"
                        value={form.schedule.startMinute}
                        onChange={(e) => setForm({
                          ...form,
                          schedule: { ...form.schedule, startMinute: parseInt(e.target.value) }
                        })}
                      >
                        <option value={0}>00</option>
                        <option value={15}>15</option>
                        <option value={30}>30</option>
                        <option value={45}>45</option>
                      </select>
                      <select
                        className="group-input time-select"
                        value={form.schedule.startAmPm}
                        onChange={(e) => setForm({
                          ...form,
                          schedule: { ...form.schedule, startAmPm: e.target.value }
                        })}
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                  </label>
                  <span className="time-separator">-</span>
                  <label>
                    End Time
                    <div className="time-picker">
                      <select
                        className="group-input time-select"
                        value={form.schedule.endHour}
                        onChange={(e) => setForm({
                          ...form,
                          schedule: { ...form.schedule, endHour: parseInt(e.target.value) }
                        })}
                      >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map(hour => (
                          <option key={hour} value={hour}>{hour}</option>
                        ))}
                      </select>
                      <span className="time-colon">:</span>
                      <select
                        className="group-input time-select"
                        value={form.schedule.endMinute}
                        onChange={(e) => setForm({
                          ...form,
                          schedule: { ...form.schedule, endMinute: parseInt(e.target.value) }
                        })}
                      >
                        <option value={0}>00</option>
                        <option value={15}>15</option>
                        <option value={30}>30</option>
                        <option value={45}>45</option>
                      </select>
                      <select
                        className="group-input time-select"
                        value={form.schedule.endAmPm}
                        onChange={(e) => setForm({
                          ...form,
                          schedule: { ...form.schedule, endAmPm: e.target.value }
                        })}
                      >
                        <option value="AM">AM</option>
                        <option value="PM">PM</option>
                      </select>
                    </div>
                  </label>
                </div>
              </div>
              
              <div className="tags-container">
                <h4>Select Tags *</h4>
                {errors.tags && <span className="error-message">{errors.tags}</span>}
                
                <div className="tag-search-container">
                  <input
                    type="text"
                    className="group-input tag-search-input"
                    placeholder="Search existing tags..."
                    value={tagSearchQuery}
                    onChange={(e) => setTagSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="tags-buttons">
                  {filteredTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-btn ${
                        form.tags.some(t => t.toLowerCase() === tag.toLowerCase()) ? 'selected' : ''
                      }`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                
                <div className="new-tag-container">
                  <input
                    type="text"
                    className="group-input new-tag-input"
                    placeholder="Create new tag..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addNewTag();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="add-tag-btn"
                    onClick={addNewTag}
                    disabled={!newTagInput.trim()}
                  >
                    Add Tag
                  </button>
                </div>
                
                {form.tags.length > 0 && (
                  <div className="selected-tags">
                    <p className="selected-tags-label">Selected tags:</p>
                    <div className="selected-tags-list">
                      {form.tags.map((tag) => (
                        <span key={tag} className="selected-tag">
                          {tag}
                          <button
                            type="button"
                            className="remove-tag-btn"
                            onClick={() => toggleTag(tag)}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="days-container">
                <h4>Meeting Days *</h4>
                {errors.days && <span className="error-message">{errors.days}</span>}
                <div className="days-buttons">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day}
                      type="button"
                      className={`day-btn ${form.schedule.days.includes(day) ? 'selected' : ''}`}
                      onClick={() => {
                        toggleDay(day);
                        if (errors.days) setErrors({ ...errors, days: '' });
                      }}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit">
                  {editingId ? 'Save Changes' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Requests Modal */}
      {showRequestsFor && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'modal-overlay') closeRequests();
          }}
        >
          <div className="modal-content">
            <h3>Manage Requests for {showRequestsFor.title}</h3>

            {(showRequestsFor.joinRequests || []).length === 0 ? (
              <p>No pending requests.</p>
            ) : (
              <ul className="requests-list">
                {showRequestsFor.joinRequests.map((req, idx) => (
                  <li key={idx}>
                    <span>{req.name || req}</span>
                    <div className="request-actions">
                      <button 
                        className="accept-group-request"
                        onClick={() => acceptRequest(showRequestsFor.id, req.id || req)}
                      >
                        Accept
                      </button>
                      <button 
                        className="refuse-group-request"
                        onClick={() => refuseRequest(showRequestsFor.id, req.id || req)}>
                        Refuse
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="form-actions">
              <button onClick={closeRequests}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteFor && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'modal-overlay') cancelDelete();
          }}
        >
          <div className="modal-content">
            <h3>Delete Group</h3>
            <p>
              Are you sure you want to delete <strong>{confirmDeleteFor.title}</strong>?
            </p>

            <div className="form-actions">
              <button onClick={cancelDelete}>Cancel</button>
              <button onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Members Modal */}
      {membersModalGroup && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'modal-overlay') closeMembersModal();
          }}
        >
          <div className="modal-content">
            <h3>Manage Members - {membersModalGroup.title}</h3>
            <p className="members-count">
              {membersModalGroup.members.length} / {membersModalGroup.size} members
            </p>

            <div className="members-list">
              {membersModalGroup.members.map((member) => (
                <div key={member.id} className="member-item">
                  <div className="member-info">
                    <span className="member-name">
                      {member.name || member.id}
                    </span>
                    {membersModalGroup.organizer?.id === member.id && (
                      <span className="owner-badge">Owner</span>
                    )}
                  </div>
                  {membersModalGroup.organizer?.id !== member.id && (
                    <button
                      type="button"
                      className="remove-member-btn"
                      onClick={() => handleRemoveMember(membersModalGroup.id, member.id)}
                      title="Remove member"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            {membersModalGroup.members.length < membersModalGroup.size && (
              <div className="add-member-section">
                <h4>Add Member</h4>
                <div className="add-member-controls">
                  <select
                    className="group-input"
                    value={selectedUserToAdd}
                    onChange={(e) => setSelectedUserToAdd(e.target.value)}
                  >
                    <option value="">Select a user...</option>
                    {availableUsers
                      .filter(user => 
                        !membersModalGroup.members.some(m => m.id === user.id)
                      )
                      .map(user => (
                        <option key={user.id} value={user.id}>
                          {user.name || user.id}
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    className="add-member-btn"
                    onClick={handleAddMember}
                    disabled={!selectedUserToAdd}
                  >
                    Add Member
                  </button>
                </div>
              </div>
            )}

            <div className="form-actions">
              <button onClick={closeMembersModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}