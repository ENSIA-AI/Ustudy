import React, { useState, useEffect, useMemo } from 'react';
import { skillLevels, daysOfWeek } from '../../../seeds/groups/groups';
import { getAllTags, addTag, initializeTags } from '../../../seeds/tags/tags';
import { groupAPI } from "../../services/groupAPI";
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const DESCRIPTION_MAX_LENGTH = 500;

  useEffect(() => {
    initializeTags();
    setAvailableTags(getAllTags());
    setAvailableUsers(getAllUsers());
  }, []);

  useEffect(() => {
    const fetchOwnedGroups = async () => {
      try {
        const ownedGroups = await groupAPI.getOwnedGroups();
        const normalizedGroups = ownedGroups.map(g => ({
          ...g,
          joinRequests: g.joinRequests || g.joinrequests || []
        }));
        setAllGroups(normalizedGroups);
      } catch (err) {
        console.error("Failed to fetch owned groups", err);
      }
    };
    fetchOwnedGroups();

    const interval = setInterval(fetchOwnedGroups, 5000);
    return () => clearInterval(interval);
  }, [currentUser]);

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
    let startHour = 7;
    let startMinute = 0;
    let startAmPm = 'PM';
    let endHour = 9;
    let endMinute = 0;
    let endAmPm = 'PM';

    if (group.schedule?.time) {
      const timeStr = group.schedule.time.trim();
      const patterns = [
        /(\d+)\s*(AM|PM)?\s*-\s*(\d+)\s*(AM|PM)/i,
        /(\d+)\s*(AM|PM)\s*-\s*(\d+)\s*(AM|PM)/i,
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

    if (!form.title || form.title.trim() === '') {
      newErrors.title = 'Title is required';
    }

    if (form.description && form.description.length > DESCRIPTION_MAX_LENGTH) {
      newErrors.description = `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less`;
    }

    if (!form.location || form.location.trim() === '') {
      newErrors.location = 'Location is required';
    }

    if (!form.tags || form.tags.length === 0) {
      newErrors.tags = 'At least one tag must be selected';
    }

    if (!form.schedule.days || form.schedule.days.length === 0) {
      newErrors.days = 'At least one meeting day must be selected';
    }

    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;

    if (!isValid) {
      console.log("Validation errors:", newErrors);
    }

    return isValid;
  };

  const formatTime = (startHour, startMinute, startAmPm, endHour, endMinute, endAmPm) => {
    const formatSingleTime = (hour, minute, amPm) => {
      const minuteStr = minute === 0 ? '' : `:${minute.toString().padStart(2, '0')}`;
      return `${hour}${minuteStr} ${amPm}`;
    };

    return `${formatSingleTime(startHour, startMinute, startAmPm)}-${formatSingleTime(endHour, endMinute, endAmPm)}`;
  };

  const createOrUpdate = async (e) => {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (!validateForm()) {
      console.log("Validation failed:", errors);
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const errorElement = document.querySelector(`.input-error`);
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
      return;
    }

    setIsSubmitting(true);

    try {
      const processedTags = form.tags.map(tag => {
        const normalizedTag = tag.trim();
        const exists = availableTags.some(t => t.toLowerCase() === normalizedTag.toLowerCase());
        if (!exists) {
          return addTag(normalizedTag);
        }
        return tag;
      });

      setAvailableTags(getAllTags());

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

      console.log("Submitting group:", safeGroup);

      if (editingId) {
        await groupAPI.updateGroup(editingId, safeGroup);
      } else {
        await groupAPI.createGroup(safeGroup);
      }

      // Refresh groups from backend
      const owned = await groupAPI.getOwnedGroups();
      setAllGroups(owned);
      setShowForm(false);
      resetForm();
      setErrors({});
    } catch (err) {
      console.error("Failed to save group:", err);
      alert(`Failed to save group: ${err.message || 'Unknown error'}`);
      if (err.message && err.message.includes('already exists')) {
        setErrors({ ...errors, title: 'Title already exists' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const askDelete = (group) => setConfirmDeleteFor(group);
  const confirmDelete = async () => {
    try {
      await groupAPI.deleteGroup(confirmDeleteFor.id);
      const owned = await groupAPI.getOwnedGroups();
      setAllGroups(owned);
      setConfirmDeleteFor(null);
    } catch (err) {
      console.error("Failed to delete group:", err);
    }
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

  const deployGroup = async (id) => {
    try {
      await groupAPI.updateGroup(id, { deployed: true, status: 'Discover' });
      const owned = await groupAPI.getOwnedGroups();
      setAllGroups(owned);
    } catch (err) {
      console.error(err);
    }
  };

  const undeployGroup = async (id) => {
    try {
      await groupAPI.updateGroup(id, { deployed: false, status: 'Private' });
      const owned = await groupAPI.getOwnedGroups();
      setAllGroups(owned);
    } catch (err) {
      console.error(err);
    }
  };

  const openRequests = async (group) => {
    try {
      const owned = await groupAPI.getOwnedGroups();
      const updatedGroup = owned.find(g => g.id === group.id);
      if (updatedGroup) {
        const normalizedGroup = {
          ...updatedGroup,
          joinRequests: updatedGroup.joinRequests || updatedGroup.joinrequests || []
        };
        console.log("Opening requests for group:", normalizedGroup.title, "Requests:", normalizedGroup.joinRequests);
        setShowRequestsFor(normalizedGroup);
        setAllGroups(owned);
      } else {
        setShowRequestsFor(group);
      }
    } catch (err) {
      console.error("Failed to fetch group requests:", err);
      setShowRequestsFor(group);
    }
  };
  const closeRequests = () => setShowRequestsFor(null);

  const acceptRequest = async (groupId, requesterId) => {
    try {
      await groupAPI.acceptJoinRequest(groupId, requesterId);
      const owned = await groupAPI.getOwnedGroups();
      setAllGroups(owned);
      const updatedGroup = owned.find(g => g.id === groupId);
      if (updatedGroup) {
        const normalizedGroup = {
          ...updatedGroup,
          joinRequests: updatedGroup.joinRequests || updatedGroup.joinrequests || []
        };
        setShowRequestsFor(normalizedGroup);
      }
    } catch (err) {
      console.error("Failed to accept request", err);
    }
  };

  const refuseRequest = async (groupId, requesterId) => {
    try {
      await groupAPI.refuseJoinRequest(groupId, requesterId);
      const owned = await groupAPI.getOwnedGroups();
      setAllGroups(owned);
      const updatedGroup = owned.find(g => g.id === groupId);
      if (updatedGroup) {
        const normalizedGroup = {
          ...updatedGroup,
          joinRequests: updatedGroup.joinRequests || updatedGroup.joinrequests || []
        };
        setShowRequestsFor(normalizedGroup);
      }
    } catch (err) {
      console.error("Failed to refuse request", err);
    }
  };

  const openMembersModal = async (group) => {
    try {
      const updatedGroup = await groupAPI.getGroupById(group.id);
      setMembersModalGroup(updatedGroup || group);
      setSelectedUserToAdd('');
    } catch (err) {
      console.error("Failed to fetch group details:", err);
      setMembersModalGroup(group);
      setSelectedUserToAdd('');
    }
  };

  const closeMembersModal = () => {
    setMembersModalGroup(null);
    setSelectedUserToAdd('');
  };

  const handleRemoveMember = async (groupId, memberId) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      try {
        await groupAPI.removeMember(groupId, memberId);
        const updatedGroup = await groupAPI.getGroupById(groupId);
        setMembersModalGroup(updatedGroup);
        const owned = await groupAPI.getOwnedGroups();
        setAllGroups(owned);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAddMember = async () => {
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

    try {
      await groupAPI.addMember(membersModalGroup.id, user.id);
      const updatedGroup = await groupAPI.getGroupById(membersModalGroup.id);
      setMembersModalGroup(updatedGroup);
      // Refresh owned groups list
      const owned = await groupAPI.getOwnedGroups();
      setAllGroups(owned);
    } catch (err) {
      console.error("Failed to add member:", err);
      alert("Failed to add member. Please try again.");
    } finally {
      setSelectedUserToAdd('');
    }
  };

  return (
    <div className="manage-groups">
      <div className="manage-groups-header">
        <span className='manage-header'>Owned Groups</span>
        <button className="create-group" onClick={openCreate}>Create New Group</button>
      </div>

      {groups.length === 0 && (
        <div className="empty-state-container">
          <div className="empty-state-icon">👥</div>
          <h3>{searchQuery ? `No groups found matching "${searchQuery}"` : 'You haven\'t created any groups yet.'}</h3>
          <p>{searchQuery ? 'Try adjusting your search terms.' : 'Create a group to start building your community!'}</p>
          {!searchQuery && (
            <button className="create-group-hero-btn" onClick={openCreate}>
              Create Your First Group
            </button>
          )}
        </div>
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
                {group.members?.length || 0}/{group.size}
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
                    href={group.discord_link || group.discordLink}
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
                    Requests ({group.joinRequests?.length || group.joinrequests?.length || 0})
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'modal-overlay') setShowForm(false);
          }}
        >
          <div className="modal-content">
            <h3>{editingId ? 'Edit Group' : 'Create Group'}</h3>

            {Object.keys(errors).length > 0 && (
              <div style={{
                backgroundColor: '#fee',
                border: '1px solid #fcc',
                borderRadius: '4px',
                padding: '10px',
                marginBottom: '15px',
                color: '#c33'
              }}>
                <strong>Please fix the following errors:</strong>
                <ul style={{ margin: '5px 0 0 20px', padding: 0 }}>
                  {Object.entries(errors).map(([key, value]) => (
                    <li key={key}>{value}</li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={createOrUpdate} className="group-form">
              <div className="form-section">
                <h4>Basic Information</h4>
                <label>
                  Title *
                  <input
                    className={`group-input ${errors.title ? 'input-error' : ''}`}
                    value={form.title}
                    onChange={(e) => {
                      setForm({ ...form, title: e.target.value });
                      if (errors.title) setErrors({ ...errors, title: '' });
                    }}
                    placeholder="e.g. Advanced Calculus Study Group"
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
                    rows={3}
                    placeholder="What is this group about?"
                  />
                  {errors.description && <span className="error-message">{errors.description}</span>}
                </label>

                <div className="form-row">
                  <label>
                    Location *
                    <input
                      className={`group-input ${errors.location ? 'input-error' : ''}`}
                      value={form.location}
                      onChange={(e) => {
                        setForm({ ...form, location: e.target.value });
                        if (errors.location) setErrors({ ...errors, location: '' });
                      }}
                      placeholder="e.g. Library Room 3B or Online"
                      required
                    />
                    {errors.location && <span className="error-message">{errors.location}</span>}
                  </label>

                  <label className="short-input">
                    Size
                    <input
                      className='group-input'
                      type="number"
                      min="1"
                      max="100"
                      value={form.size}
                      onChange={(e) =>
                        setForm({ ...form, size: parseInt(e.target.value) })
                      }
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h4>Details & Media</h4>
                <div className="form-row">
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
                </div>

                <label>
                  Discord Link
                  <input
                    className='group-input'
                    value={form.discordLink}
                    onChange={(e) =>
                      setForm({ ...form, discordLink: e.target.value })
                    }
                    placeholder="https://discord.gg/..."
                  />
                </label>

                <label>
                  Cover Image URL
                  <input
                    className='group-input'
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </label>
                {form.image && form.image !== DEFAULT_IMAGE && (
                  <div className="image-preview">
                    <img src={form.image} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
                  </div>
                )}
              </div>

              <div className="form-section">
                <div className="schedule-time-container">
                  <h4>Schedule Time *</h4>
                  <div className="time-inputs">
                    <label>
                      Start Time
                      <input
                        type="time"
                        className="group-input time-input"
                        value={(() => {
                          const { startHour, startMinute, startAmPm } = form.schedule;
                          if (!startHour) return "19:00";
                          let hour = startHour;
                          if (startAmPm === 'PM' && hour !== 12) hour += 12;
                          if (startAmPm === 'AM' && hour === 12) hour = 0;
                          return `${hour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}`;
                        })()}
                        onChange={(e) => {
                          const [h, m] = e.target.value.split(':').map(Number);
                          const amPm = h >= 12 ? 'PM' : 'AM';
                          const hour12 = h % 12 || 12;
                          setForm({
                            ...form,
                            schedule: {
                              ...form.schedule,
                              startHour: hour12,
                              startMinute: m,
                              startAmPm: amPm
                            }
                          });
                        }}
                      />
                    </label>
                    <span className="time-separator">-</span>
                    <label>
                      End Time
                      <input
                        type="time"
                        className="group-input time-input"
                        value={(() => {
                          const { endHour, endMinute, endAmPm } = form.schedule;
                          if (!endHour) return "21:00";
                          let hour = endHour;
                          if (endAmPm === 'PM' && hour !== 12) hour += 12;
                          if (endAmPm === 'AM' && hour === 12) hour = 0;
                          return `${hour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;
                        })()}
                        onChange={(e) => {
                          const [h, m] = e.target.value.split(':').map(Number);
                          const amPm = h >= 12 ? 'PM' : 'AM';
                          const hour12 = h % 12 || 12;
                          setForm({
                            ...form,
                            schedule: {
                              ...form.schedule,
                              endHour: hour12,
                              endMinute: m,
                              endAmPm: amPm
                            }
                          });
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-section">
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
                        className={`tag-btn ${form.tags.some(t => t.toLowerCase() === tag.toLowerCase()) ? 'selected' : ''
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
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} disabled={isSubmitting}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRequestsFor && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target.className === 'modal-overlay') closeRequests();
          }}
        >
          <div className="modal-content">
            <h3>Manage Requests for {showRequestsFor.title}</h3>

            {(() => {
              const requests = showRequestsFor.joinRequests || showRequestsFor.joinrequests || [];
              console.log("Requests modal - group:", showRequestsFor.title, "requests count:", requests.length, "requests:", requests);

              if (requests.length === 0) {
                return <p>No pending requests.</p>;
              }

              return (
                <ul className="requests-list">
                  {requests.map((req) => {
                    const requesterId = typeof req === 'object' ? req.id : req;
                    const requesterName = typeof req === 'object' ? (req.name || 'Unknown User') : 'Unknown User';
                    return (
                      <li key={requesterId}>
                        <span>{requesterName}</span>
                        <div className="request-actions">
                          <button
                            className="accept-group-request"
                            onClick={() => acceptRequest(showRequestsFor.id, requesterId)}
                          >
                            Accept
                          </button>
                          <button
                            className="refuse-group-request"
                            onClick={() => refuseRequest(showRequestsFor.id, requesterId)}>
                            Refuse
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              );
            })()}
            <div className="form-actions">
              <button onClick={closeRequests}>Done</button>
            </div>
          </div>
        </div>
      )}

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
              {membersModalGroup.members?.length || 0} / {membersModalGroup.size} members
            </p>

            <div className="members-list">
              {(membersModalGroup.members || []).map((member) => (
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

            {membersModalGroup.members && membersModalGroup.members.length < membersModalGroup.size && (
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
