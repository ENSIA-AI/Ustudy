import React from "react";
import "./GroupSwitcher.css";

export function GroupSwitcher({ activeGroupTab, setActiveGroupTab, searchQuery, setSearchQuery }) {

  return (
    <div className="group-switcher-display">
        <input 
          type="text" 
          placeholder="Search groups by title, tags, location, skill level..." 
          className="group-search-bar"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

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
