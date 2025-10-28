// Storage utility for managing groups and user data in localStorage

const GROUPS_KEY = 'groups';
const CURRENT_USER_KEY = 'currentUser';

// Get current user from localStorage
export const getCurrentUser = () => {
  return localStorage.getItem(CURRENT_USER_KEY) || 'user1';
};

// Set current user in localStorage
export const setCurrentUser = (userId) => {
  localStorage.setItem(CURRENT_USER_KEY, userId);
};

// Get all groups from localStorage
export const getGroups = () => {
  try {
    const data = localStorage.getItem(GROUPS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

// Save groups to localStorage
export const saveGroups = (groups) => {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  } catch (error) {
    console.error('Error saving groups:', error);
  }
};

// Initialize groups with sample data if none exist
export const initializeGroups = (sampleGroups) => {
  const existingGroups = getGroups();
  if (existingGroups.length === 0) {
    saveGroups(sampleGroups);
    return sampleGroups;
  }
  return existingGroups;
};

// Add a new group
export const addGroup = (group, currentUser = getCurrentUser()) => {
  const groups = getGroups();
  const newGroup = {
    ...group,
    id: Date.now() + Math.floor(Math.random() * 1000),
    members: [{ name: currentUser, id: currentUser }],
    organizer: { name: currentUser, id: currentUser, rating: 4.0 },
    joinRequests: []
  };
  const updatedGroups = [...groups, newGroup];
  saveGroups(updatedGroups);
  return newGroup;
};

// Update an existing group
export const updateGroup = (groupId, updates) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => 
    group.id === groupId ? { ...group, ...updates } : group
  );
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Delete a group
export const deleteGroup = (groupId) => {
  const groups = getGroups();
  const updatedGroups = groups.filter(group => group.id !== groupId);
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Send a join request to a group
export const sendJoinRequest = (groupId, requesterId) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => {
    if (group.id === groupId) {
      const existingRequest = group.joinRequests.find(req => req.id === requesterId);
      if (!existingRequest) {
        return {
          ...group,
          joinRequests: [...group.joinRequests, { id: requesterId, name: requesterId }]
        };
      }
    }
    return group;
  });
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Accept a join request
export const acceptJoinRequest = (groupId, requesterId) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => {
    if (group.id === groupId) {
      const isAlreadyMember = group.members.some(member => member.id === requesterId);
      if (!isAlreadyMember) {
        return {
          ...group,
          members: [...group.members, { id: requesterId, name: requesterId }],
          joinRequests: group.joinRequests.filter(req => req.id !== requesterId)
        };
      }
    }
    return group;
  });
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Refuse a join request
export const refuseJoinRequest = (groupId, requesterId) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => {
    if (group.id === groupId) {
      return {
        ...group,
        joinRequests: group.joinRequests.filter(req => req.id !== requesterId)
      };
    }
    return group;
  });
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Get groups owned by current user
export const getOwnedGroups = (currentUser = getCurrentUser()) => {
  const groups = getGroups();
  return groups.filter(group => group.organizer.id === currentUser);
};

// Get groups where current user is a member (but not owner)
export const getMemberGroups = (currentUser = getCurrentUser()) => {
  const groups = getGroups();
  return groups.filter(group => 
    // User is a member but not the owner
    group.members.some(member => member.id === currentUser) && 
    group.organizer.id !== currentUser
  );
};

// Get groups available for discovery (not owned, not member, no pending request, and deployed)
export const getDiscoverableGroups = (currentUser = getCurrentUser()) => {
  const groups = getGroups();
  
  return groups.filter(group => {
    // Not owned by current user
    if (group.organizer.id === currentUser) return false;
    
    // Not a member
    if (group.members.some(member => member.id === currentUser)) return false;
    
    // No pending request from current user
    if (group.joinRequests.some(req => req.id === currentUser)) return false;
    
    // Only show deployed groups (status: 'Discover')
    if (group.status !== 'Discover') return false;
    
    return true;
  });
};

// Get groups where current user has pending join requests (wait list)
export const getPendingRequests = (currentUser = getCurrentUser()) => {
  const groups = getGroups();
  return groups.filter(group => 
    group.joinRequests.some(req => req.id === currentUser)
  );
};

// Helper function to refresh all components when data changes
export const refreshData = () => {
  // This function can be called to trigger re-renders in components
  // when localStorage data changes
  window.dispatchEvent(new Event('storage'));
};