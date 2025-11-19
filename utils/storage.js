// Storage utility for managing groups and user data
// Uses shared groups pool that all users can access

import { getUser, getAllUsers } from '../seeds/users/users.js';

// Shared groups key - all users see the same groups pool
const SHARED_GROUPS_KEY = 'all_groups';

// Get current user from route (should be passed as parameter, not from localStorage)
export const getCurrentUser = (userId) => {
  return userId || 'user1';
};

// Get all groups from shared storage
export const getGroups = () => {
  try {
    const storedData = localStorage.getItem(SHARED_GROUPS_KEY);
    if (storedData) {
      return JSON.parse(storedData);
    }
  } catch (error) {
    console.error('Error reading stored groups:', error);
  }
  
  // If no shared groups exist, initialize from all users' initial data
  return initializeSharedGroups();
};

// Save groups to shared storage
export const saveGroups = (groups) => {
  try {
    localStorage.setItem(SHARED_GROUPS_KEY, JSON.stringify(groups));
  } catch (error) {
    console.error('Error saving groups:', error);
  }
};

// Initialize shared groups pool from all users' initial data
const initializeSharedGroups = () => {
  const allUsers = getAllUsers();
  const allGroupsMap = new Map();
  
  // Collect all unique groups from all users
  allUsers.forEach(user => {
    if (user.groups && Array.isArray(user.groups)) {
      user.groups.forEach(group => {
        // Use group id as key to avoid duplicates
        if (!allGroupsMap.has(group.id)) {
          allGroupsMap.set(group.id, { ...group });
        } else {
          // Merge members and join requests if group already exists
          const existing = allGroupsMap.get(group.id);
          const existingMemberIds = new Set(existing.members.map(m => m.id));
          const existingRequestIds = new Set((existing.joinRequests || []).map(r => r.id || r));
          
          // Add new members
          group.members.forEach(member => {
            if (!existingMemberIds.has(member.id)) {
              existing.members.push(member);
              existingMemberIds.add(member.id);
            }
          });
          
          // Add new join requests
          if (group.joinRequests) {
            group.joinRequests.forEach(req => {
              const reqId = req.id || req;
              if (!existingRequestIds.has(reqId)) {
                existing.joinRequests = existing.joinRequests || [];
                existing.joinRequests.push(req);
                existingRequestIds.add(reqId);
              }
            });
          }
        }
      });
    }
  });
  
  const allGroups = Array.from(allGroupsMap.values());
  saveGroups(allGroups);
  return allGroups;
};

// Initialize groups (ensures shared pool exists)
export const initializeGroups = () => {
  const existingGroups = getGroups();
  if (existingGroups.length === 0) {
    return initializeSharedGroups();
  }
  return existingGroups;
};

// Add a new group (adds to shared pool)
export const addGroup = (group, currentUser) => {
  const groups = getGroups();
  const newGroup = {
    ...group,
    id: Date.now() + Math.floor(Math.random() * 1000),
    members: [{ name: currentUser, id: currentUser }],
    organizer: { name: currentUser, id: currentUser, rating: 4.0 },
    joinRequests: group.joinRequests || []
  };
  const updatedGroups = [...groups, newGroup];
  saveGroups(updatedGroups);
  return newGroup;
};

// Update an existing group (updates shared pool)
export const updateGroup = (groupId, updates) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => 
    group.id === groupId ? { ...group, ...updates } : group
  );
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Delete a group (removes from shared pool)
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
      const existingRequest = (group.joinRequests || []).find(req => {
        const reqId = typeof req === 'string' ? req : req.id;
        return reqId === requesterId;
      });
      if (!existingRequest) {
        return {
          ...group,
          joinRequests: [...(group.joinRequests || []), { id: requesterId, name: requesterId }]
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
          joinRequests: (group.joinRequests || []).filter(req => {
            const reqId = typeof req === 'string' ? req : req.id;
            return reqId !== requesterId;
          })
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
        joinRequests: (group.joinRequests || []).filter(req => {
          const reqId = typeof req === 'string' ? req : req.id;
          return reqId !== requesterId;
        })
      };
    }
    return group;
  });
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Get groups owned by current user
export const getOwnedGroups = (currentUser) => {
  const groups = getGroups();
  return groups.filter(group => group.organizer.id === currentUser);
};

// Get groups where current user is a member (but not owner)
export const getMemberGroups = (currentUser) => {
  const groups = getGroups();
  return groups.filter(group => 
    // User is a member but not the owner
    group.members.some(member => member.id === currentUser) && 
    group.organizer.id !== currentUser
  );
};

// Get groups available for discovery (not owned, not member, no pending request, and deployed)
export const getDiscoverableGroups = (currentUser) => {
  const groups = getGroups();
  
  return groups.filter(group => {
    // Not owned by current user
    if (group.organizer.id === currentUser) return false;
    
    // Not a member
    if (group.members.some(member => member.id === currentUser)) return false;
    
    // No pending request from current user
    const hasPendingRequest = (group.joinRequests || []).some(req => {
      const reqId = typeof req === 'string' ? req : req.id;
      return reqId === currentUser;
    });
    if (hasPendingRequest) return false;
    
    // Only show deployed groups (status: 'Discover')
    if (group.status !== 'Discover') return false;
    
    return true;
  });
};

// Get groups where current user has pending join requests (wait list)
export const getPendingRequests = (currentUser) => {
  const groups = getGroups();
  return groups.filter(group => {
    return (group.joinRequests || []).some(req => {
      const reqId = typeof req === 'string' ? req : req.id;
      return reqId === currentUser;
    });
  });
};

// Leave a group (remove user from members list)
export const leaveGroup = (groupId, userId) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => {
    if (group.id === groupId) {
      return {
        ...group,
        members: group.members.filter(member => member.id !== userId)
      };
    }
    return group;
  });
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Remove a member from a group (owner only)
export const removeMember = (groupId, memberId) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => {
    if (group.id === groupId) {
      return {
        ...group,
        members: group.members.filter(member => member.id !== memberId)
      };
    }
    return group;
  });
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Add a member to a group (owner only)
export const addMember = (groupId, userId, userName) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => {
    if (group.id === groupId) {
      const isAlreadyMember = group.members.some(member => member.id === userId);
      if (!isAlreadyMember && group.members.length < group.size) {
        return {
          ...group,
          members: [...group.members, { id: userId, name: userName || userId }]
        };
      }
    }
    return group;
  });
  saveGroups(updatedGroups);
  return updatedGroups;
};

// Helper function to refresh all components when data changes
export const refreshData = () => {
  // This function can be called to trigger re-renders in components
  // when localStorage data changes
  window.dispatchEvent(new Event('storage'));
};