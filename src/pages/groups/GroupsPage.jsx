import React, { useState, useEffect } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import './GroupsPage.css';
import GroupCard from '../../components/groups/GroupCard';
import { GroupSwitcher } from '../../components/groups/GroupSwitcher';
import { Hero } from '../../components/groups/Hero';
import ManageGroups from '../../components/groups/ManageGroups';
import MatchedGroups from '../../components/groups/MatchedGroups';
import { initializeGroups } from '../../../utils/storage';
import { getUser } from '../../../seeds/users/users';

function GroupsPage() {
  const { userId } = useParams();
  const currentUser = userId || 'user1';
  
  // Redirect to default user if no userId in route
  if (!userId) {
    return <Navigate to="/groups/user1" replace />;
  }

  // Check if user exists
  const user = getUser(currentUser);
  if (!user) {
    return <Navigate to="/groups/user1" replace />;
  }
  
  const [activeGroupTab, setActiveGroupTab] = useState(
    () => localStorage.getItem(`activeGroupTab_${currentUser}`) || "discover-groups"
  );

  const [searchQuery, setSearchQuery] = useState('');

  // Initialize shared groups pool
  useEffect(() => {
    initializeGroups();
  }, []);

  // Save tab selection to localStorage (user-specific)
  useEffect(() => {
    localStorage.setItem(`activeGroupTab_${currentUser}`, activeGroupTab);
  }, [activeGroupTab, currentUser]);

  // Clear search when switching tabs
  useEffect(() => {
    setSearchQuery('');
  }, [activeGroupTab]);

  return (
    <>
      <Hero />
      
      <GroupSwitcher 
        activeGroupTab={activeGroupTab} 
        setActiveGroupTab={setActiveGroupTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {activeGroupTab === "manage-groups" && (
        <ManageGroups currentUser={currentUser} searchQuery={searchQuery} />
      )}
      {activeGroupTab === "discover-groups" && (
        <GroupCard currentUser={currentUser} searchQuery={searchQuery} />
      )}
      {activeGroupTab === "matched-groups" && (
        <MatchedGroups currentUser={currentUser} searchQuery={searchQuery} />
      )}
    </>
  );
}

export default GroupsPage;