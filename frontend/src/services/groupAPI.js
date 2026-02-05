import { apiCall } from './apiClient';

export const groupAPI = {
    getAllGroups: async (limit = 100, offset = 0) => {
        return apiCall(`/groups?limit=${limit}&offset=${offset}`);
    },

    getOwnedGroups: async () => {
        return apiCall('/groups/owned');
    },

    getJoinedGroups: async () => {
        return apiCall('/groups/joined');
    },

    getRequestedGroups: async () => {
        return apiCall('/groups/requested');
    },

    getGroupById: async (id) => {
        return apiCall(`/groups/${id}`);
    },

    createGroup: async (groupData) => {
        return apiCall('/groups', {
            method: 'POST',
            body: JSON.stringify(groupData),
            headers: {
                'Content-Type': 'application/json',
            },
        });
    },

    updateGroup: async (id, groupData) => {
        const cleanData = { ...groupData };
        delete cleanData.members;

        return apiCall(`/groups/${id}`, {
            method: 'PUT',
            body: JSON.stringify(cleanData),
            headers: { 'Content-Type': 'application/json' }
        });
    },

    deleteGroup: async (id) => {
        return apiCall(`/groups/${id}`, {
            method: 'DELETE',
        });
    },

    joinGroup: async (id) => {
        return apiCall(`/groups/${id}/join`, {
            method: 'POST',
        });
    },

    leaveGroup: async (id) => {
        return apiCall(`/groups/${id}/leave`, {
            method: 'POST',
        });
    },

    removeMember: async (groupId, userId) => {
        return apiCall(`/groups/${groupId}/members/${userId}`, {
            method: 'DELETE'
        });
    },

    acceptJoinRequest: async (groupId, requesterId) => {
        return apiCall(`/groups/${groupId}/requests/${requesterId}/accept`, { method: 'POST' });
    },

    refuseJoinRequest: async (groupId, requesterId) => {
        return apiCall(`/groups/${groupId}/requests/${requesterId}/refuse`, { method: 'POST' });
    },

    cancelJoinRequest: async (groupId) => {
        return apiCall(`/groups/${groupId}/requests/cancel`, { method: 'POST' });
    },

    addMember: async (groupId, userId) => {
        return apiCall(`/groups/${groupId}/members`, {
            method: 'POST',
            body: JSON.stringify({ userId }),
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
