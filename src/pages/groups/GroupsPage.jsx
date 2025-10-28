import React, { useState, useEffect } from 'react';
import './GroupsPage.css';
import GroupCard from '../../components/groups/GroupCard';
import { GroupSwitcher } from '../../components/groups/GroupSwitcher';
import { Hero } from '../../components/groups/Hero';
import ManageGroups from '../../components/groups/ManageGroups';
import MatchedGroups from '../../components/groups/MatchedGroups';
import { initializeGroups } from '../../../utils/storage';
import { sampleGroups } from '../../../seeds/groups/groups';

function GroupsPage() {
  // Current user simulation - use the dropdown to test different users
  // This simulates different users logging in and seeing different data
  const [currentUser, setCurrentUser] = useState("user1");
  
  const [activeGroupTab, setActiveGroupTab] = useState(
    () => localStorage.getItem("activeGroupTab") || "discover-groups"
  );

  // Initialize groups with sample data if none exist
  useEffect(() => {
    initializeGroups(sampleGroups);
  }, []);

  // Save tab selection to localStorage
  useEffect(() => {
    localStorage.setItem("activeGroupTab", activeGroupTab);
  }, [activeGroupTab]);

  return (
    <>
      <Hero />
      
      {/* User Switcher for Testing */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        margin: '10px 0',
        gap: '10px',
        alignItems: 'center'
      }}>
        <span style={{ color: '#a3e635', fontWeight: 'bold' }}>Current User:</span>
        <select 
          value={currentUser} 
          onChange={(e) => setCurrentUser(e.target.value)}
          style={{
            padding: '5px 10px',
            borderRadius: '5px',
            backgroundColor: 'rgba(15, 23, 42, 0.8)',
            color: '#a3e635',
            border: '1px solid #06b6d4'
          }}
        >
          <option value="user1">User 1</option>
          <option value="user2">User 2</option>
          <option value="user3">User 3</option>
        </select>
      </div>

      <GroupSwitcher 
        activeGroupTab={activeGroupTab} 
        setActiveGroupTab={setActiveGroupTab} 
      />

      {activeGroupTab === "manage-groups" && <ManageGroups currentUser={currentUser} />}
      {activeGroupTab === "discover-groups" && <GroupCard currentUser={currentUser} />}
      {activeGroupTab === "matched-groups" && <MatchedGroups currentUser={currentUser} />}
    </>
  );
}

export default GroupsPage;