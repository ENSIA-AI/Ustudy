import React from "react";
import "./GroupSwitcher.css";

export function GroupSwitcher({ activeGroupTab, setActiveGroupTab }) {

  return (
    <div className="group-switcher-display">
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
