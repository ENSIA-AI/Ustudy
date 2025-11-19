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
import GroupSearchResults from '../../components/groups/GroupSearchResults';

const DEFAULT_FILTERS = {
  tags: [],
  days: [],
  minRating: '',
  maxRating: '',
  timeRange: {
    startHour: '',
    startMinute: '',
    startAmPm: 'AM',
    endHour: '',
    endMinute: '',
    endAmPm: 'PM'
  }
};

function GroupsPage() {
  const { userId } = useParams();
  
  const currentUser = userId || 'user1';
  
  const [activeGroupTab, setActiveGroupTab] = useState("discover-groups");
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS }));
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    initializeGroups();
  }, []);

  useEffect(() => {
    const savedTab = localStorage.getItem(`activeGroupTab_${currentUser}`);
    if (savedTab) {
      setActiveGroupTab(savedTab);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(`activeGroupTab_${currentUser}`, activeGroupTab);
  }, [activeGroupTab, currentUser]);

  useEffect(() => {
    setSearchQuery('');
    setFilters({ ...DEFAULT_FILTERS });
    setShowSearchResults(false);
  }, [activeGroupTab]);

  const user = getUser(currentUser);
  if (!user) {
    return <Navigate to="/groups/user1" replace />;
  }

  const openSearchResults = () => {
    setShowSearchResults(true);
  };

  const closeSearchResults = () => {
    setShowSearchResults(false);
  };

  return (
    <>
      <Hero />
      
      <GroupSwitcher 
        activeGroupTab={activeGroupTab} 
        setActiveGroupTab={setActiveGroupTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={openSearchResults}
      />

      {showSearchResults ? (
        <GroupSearchResults
          currentUser={currentUser}
          searchQuery={searchQuery}
          filters={filters}
          setFilters={setFilters}
          defaultFilters={DEFAULT_FILTERS}
          onExit={closeSearchResults}
        />
      ) : (
        <>
          {activeGroupTab === "manage-groups" && (
            <ManageGroups 
              currentUser={currentUser} 
              searchQuery={searchQuery} 
            />
          )}
          {activeGroupTab === "discover-groups" && (
            <GroupCard 
              currentUser={currentUser} 
              searchQuery={searchQuery} 
            />
          )}
          {activeGroupTab === "matched-groups" && (
            <MatchedGroups 
              currentUser={currentUser} 
              searchQuery={searchQuery} 
            />
          )}
        </>
      )}
    </>
  );
}

export default GroupsPage;