
import { getUser, getAllUsers } from '../seeds/users/users.js';


const SHARED_GROUPS_KEY = 'all_groups';

export const getCurrentUser = (userId) => {
  return userId || 'user1';
};

export const getGroups = () => {
  try {
    const storedData = localStorage.getItem(SHARED_GROUPS_KEY);
    if (storedData) {
      return JSON.parse(storedData);
    }
  } catch (error) {
    console.error('Error reading stored groups:', error);
  }
  
  return initializeSharedGroups();
};

export const saveGroups = (groups) => {
  try {
    localStorage.setItem(SHARED_GROUPS_KEY, JSON.stringify(groups));
  } catch (error) {
    console.error('Error saving groups:', error);
  }
};

const initializeSharedGroups = () => {
  const allUsers = getAllUsers();
  const allGroupsMap = new Map();

  allUsers.forEach(user => {
    if (user.groups && Array.isArray(user.groups)) {
      user.groups.forEach(group => {
        if (!allGroupsMap.has(group.id)) {
          allGroupsMap.set(group.id, { ...group });
        } else {
          const existing = allGroupsMap.get(group.id);
          const existingMemberIds = new Set(existing.members.map(m => m.id));
          const existingRequestIds = new Set((existing.joinRequests || []).map(r => r.id || r));

          group.members.forEach(member => {
            if (!existingMemberIds.has(member.id)) {
              existing.members.push(member);
              existingMemberIds.add(member.id);
            }
          });
          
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

export const initializeGroups = () => {
  const existingGroups = getGroups();
  if (existingGroups.length === 0) {
    return initializeSharedGroups();
  }
  return existingGroups;
};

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

export const updateGroup = (groupId, updates) => {
  const groups = getGroups();
  const updatedGroups = groups.map(group => 
    group.id === groupId ? { ...group, ...updates } : group
  );
  saveGroups(updatedGroups);
  return updatedGroups;
};

export const deleteGroup = (groupId) => {
  const groups = getGroups();
  const updatedGroups = groups.filter(group => group.id !== groupId);
  saveGroups(updatedGroups);
  return updatedGroups;
};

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

export const getOwnedGroups = (currentUser) => {
  const groups = getGroups();
  return groups.filter(group => group.organizer.id === currentUser);
};

export const getMemberGroups = (currentUser) => {
  const groups = getGroups();
  return groups.filter(group => 
    group.members.some(member => member.id === currentUser) && 
    group.organizer.id !== currentUser
  );
};

export const getDiscoverableGroups = (currentUser) => {
  const groups = getGroups();
  
  return groups.filter(group => {
    if (group.organizer.id === currentUser) return false;
    
    if (group.members.some(member => member.id === currentUser)) return false;
    
    const hasPendingRequest = (group.joinRequests || []).some(req => {
      const reqId = typeof req === 'string' ? req : req.id;
      return reqId === currentUser;
    });
    if (hasPendingRequest) return false;
    
    if (group.status !== 'Discover') return false;
    
    return true;
  });
};

export const getPendingRequests = (currentUser) => {
  const groups = getGroups();
  return groups.filter(group => {
    return (group.joinRequests || []).some(req => {
      const reqId = typeof req === 'string' ? req : req.id;
      return reqId === currentUser;
    });
  });
};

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

export const refreshData = () => {
  window.dispatchEvent(new Event('storage'));
};