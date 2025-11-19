import { useState, useMemo, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./CommunitySearchBar.css";


export default function CommunitySearchBar({ communities = [] }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);

  const filteredCommunities = useMemo(() => {
    return communities.filter((c) =>
      c.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, communities]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setQuery("");
      }
    }

    if (query !== "") {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [query]);

  return (
    <div className="community-search-container" ref={containerRef}>
      <div className="search-bar">
        <Search className="search-icon" size={18} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search communities..."
        />
      </div>

     {query !== "" && (
      <div className="results">
          {filteredCommunities.length === 0 ? 
          ( <p className="no-results">No communities found.</p>) : (
            filteredCommunities.map((c) => (
              <div
                key={c.id}
                className="community-item"
                onClick={() => {
                  navigate(`/forums/${c.name}`);
                  setQuery("");
                }}
              >
                #{c.name}
              </div>
            ))
          )}
        </div>
     )}
    </div>
  );
}

