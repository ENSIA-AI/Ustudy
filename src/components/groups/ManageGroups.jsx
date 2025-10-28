import React, { useState, useEffect } from 'react';
import { skillLevels, daysOfWeek, allTags } from '../../../seeds/groups/groups';
import { 
  getOwnedGroups, 
  addGroup, 
  updateGroup, 
  deleteGroup, 
  acceptJoinRequest, 
  refuseJoinRequest,
  getGroups 
} from '../../../utils/storage';
import './ManageGroups.css'

export default function ManageGroups({ currentUser }) {
  const DEFAULT_IMAGE = '/default-group.jpg';
  const DEFAULT_DISCORD = 'https://discord.gg/example';

  const [groups, setGroups] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(blankForm());
  const [showRequestsFor, setShowRequestsFor] = useState(null);
  const [confirmDeleteFor, setConfirmDeleteFor] = useState(null);

  // Load groups owned by current user
  useEffect(() => {
    const ownedGroups = getOwnedGroups(currentUser);
    setGroups(ownedGroups);
  }, [currentUser]);

  function blankForm() {
    return {
      title: '',
      description: '',
      size: 10,
      location: '',
      schedule: { days: [], time: '' },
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
    setShowForm(true);
  };

  const openEdit = (group) => {
    setForm({ ...group });
    setEditingId(group.id);
    setShowForm(true);
  };

  const createOrUpdate = (e) => {
    e.preventDefault();
    const safeGroup = {
      title: form.title || 'Untitled Group',
      description: form.description,
      size: form.size,
      location: form.location,
      schedule: form.schedule,
      skillLevel: form.skillLevel,
      tags: form.tags,
      image: form.image || DEFAULT_IMAGE,
      discordLink: form.discordLink || DEFAULT_DISCORD,
      deployed: form.deployed,
      status: form.deployed ? 'Discover' : 'Private'
    };

    if (editingId) {
      updateGroup(editingId, safeGroup);
    } else {
      addGroup(safeGroup, currentUser);
    }
    
    // Refresh groups
    setGroups(getOwnedGroups(currentUser));
    setShowForm(false);
    resetForm();
  };

  const askDelete = (group) => setConfirmDeleteFor(group);
  const confirmDelete = () => {
    deleteGroup(confirmDeleteFor.id);
    setGroups(getOwnedGroups(currentUser));
    setConfirmDeleteFor(null);
  };
  const cancelDelete = () => setConfirmDeleteFor(null);

  const toggleTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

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
    setGroups(getOwnedGroups(currentUser));
  };

  const undeployGroup = (id) => {
    updateGroup(id, { deployed: false, status: 'Private' });
    setGroups(getOwnedGroups(currentUser));
  };

  const openRequests = (group) => setShowRequestsFor(group);
  const closeRequests = () => setShowRequestsFor(null);

  const acceptRequest = (groupId, requesterId) => {
    acceptJoinRequest(groupId, requesterId);
    // Refresh the requests modal with updated data
    const allGroups = getGroups();
    const updatedGroup = allGroups.find(g => g.id === groupId);
    setShowRequestsFor(updatedGroup);
    setGroups(getOwnedGroups(currentUser));
  };

  const refuseRequest = (groupId, requesterId) => {
    refuseJoinRequest(groupId, requesterId);
    // Refresh the requests modal with updated data
    const allGroups = getGroups();
    const updatedGroup = allGroups.find(g => g.id === groupId);
    setShowRequestsFor(updatedGroup);
    setGroups(getOwnedGroups(currentUser));
  };

  return (
    <div className="manage-groups">
      <div className="manage-groups-header">
         <span className='manage-header'>Owned Groups</span>
        <button className="create-group" onClick={openCreate}>Create New Group</button>
      </div>

      {groups.length === 0 && <p className="empty">No groups created yet.</p>}

      <div className="owned-groups-list">
        {groups.map((group) => (
          <div className="owned-group-card" key={group.id}>
            <div className='owned-group-card-left'>
              <button className="group-members">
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
                Title
                <input
                  className='group-input'
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  className='group-input'
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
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
                Location
                <input
                  className='group-input'
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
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

              <label>
                Schedule Time
                <input
                  className='group-input'
                  value={form.schedule.time}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      schedule: { ...form.schedule, time: e.target.value },
                    })
                  }
                />
              </label>
              
              <div className="tags-container">
                <h4>Select Tags:</h4>
                <div className="tags-buttons">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-btn ${
                        form.tags.includes(tag) ? 'selected' : ''
                      }`}
                      onClick={() => toggleTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="days-container">
                <h4>Meeting Days:</h4>
                <div className="days-buttons">
                  {daysOfWeek.map((day) => (
                    <button
                      key={day}
                      type="button"
                      className={`day-btn ${form.schedule.days.includes(day) ? 'selected' : ''}`}
                      onClick={() => toggleDay(day)}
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
                        onClick={() => acceptRequest(showRequestsFor.id, req.id || req)}
                      >
                        Accept
                      </button>
                      <button onClick={() => refuseRequest(showRequestsFor.id, req.id || req)}>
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
    </div>
  );
}