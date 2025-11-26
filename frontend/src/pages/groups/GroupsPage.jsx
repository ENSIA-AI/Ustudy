import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './GroupsPage.css';
import GroupCard from '../../components/groups/GroupCard';
import { GroupSwitcher } from '../../components/groups/GroupSwitcher';
import { Hero } from '../../components/groups/Hero';
import ManageGroups from '../../components/groups/ManageGroups';
import MatchedGroups from '../../components/groups/MatchedGroups';
import { initializeGroups } from '../../../utils/storage';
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
  // We allow optional userId (but we NEVER redirect)
  const { userId } = useParams();

  // If no userId, default to "user1"
  const currentUser = userId || "user1";

  const [activeGroupTab, setActiveGroupTab] = useState(
    () => localStorage.getItem(`activeGroupTab_${currentUser}`) || "discover-groups"
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(() => ({ ...DEFAULT_FILTERS }));
  const [showSearchResults, setShowSearchResults] = useState(false);

<<<<<<< HEAD
=======
  // Initialize shared groups once
>>>>>>> 2a2647c (final)
  useEffect(() => {
    initializeGroups();
  }, []);

  // Save tab selection to localStorage
  useEffect(() => {
    localStorage.setItem(`activeGroupTab_${currentUser}`, activeGroupTab);
  }, [activeGroupTab, currentUser]);

  useEffect(() => {
    setSearchQuery('');
    setFilters({ ...DEFAULT_FILTERS });
    setShowSearchResults(false);
  }, [activeGroupTab]);

  return (
    <>
      <Hero />

      <GroupSwitcher
        activeGroupTab={activeGroupTab}
        setActiveGroupTab={setActiveGroupTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={() => setShowSearchResults(true)}
      />

      {showSearchResults ? (
        <GroupSearchResults
          currentUser={currentUser}
          searchQuery={searchQuery}
          filters={filters}
          setFilters={setFilters}
          defaultFilters={DEFAULT_FILTERS}
          onExit={() => setShowSearchResults(false)}
        />
      ) : (
        <>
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
      )}
    </>
  );
}

export default GroupsPage;
