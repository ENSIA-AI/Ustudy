import React from "react";
import "./GroupSwitcher.css";

export function GroupSwitcher({
  activeGroupTab,
  setActiveGroupTab,
  searchQuery,
  setSearchQuery,
  onSearchSubmit
}) {
  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onSearchSubmit();
    }
  };

  return (
    <div className="group-switcher-display">
      <div className="group-search-wrapper">
        <div className="group-search-row">
          <input 
            type="text" 
            placeholder="Search groups by title, tags, location, skill level..." 
            className="group-search-bar"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            className="group-search-button"
            onClick={onSearchSubmit}
          >
            Search
          </button>
        </div>
      </div>

      <div className="group-switcher">
        <button
          className={`group-switcher-button${activeGroupTab === "manage-groups" ? "-active" : ""}`}
          onClick={() => setActiveGroupTab("manage-groups")}
        >
          Manage Groups
        </button>
        
        <button
          className={`group-switcher-button${activeGroupTab === "discover-groups" ? "-active" : ""}`}
          onClick={() => setActiveGroupTab("discover-groups")}
        >
          Discover Groups
        </button>

        <button
          className={`group-switcher-button${activeGroupTab === "matched-groups" ? "-active" : ""}`}
          onClick={() => setActiveGroupTab("matched-groups")}
        >
          Matched Groups
        </button>
      </div>
    </div>
  );
}
