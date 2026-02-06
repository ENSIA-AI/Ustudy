import { useState, useMemo, useRef, useEffect } from "react";
import { Search, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { communityAPI } from "../../../services/forumAPI";
import "./CommunitySearchBar.css";


export default function CommunitySearchBar({ communities = [] }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [lastFetchedQuery, setLastFetchedQuery] = useState("");
  const containerRef = useRef(null);
  const activeQueryRef = useRef("");


  const localFiltered = useMemo(() => {
    if (query === "") return [];
    return communities.filter((c) =>
      c.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, communities]);

  useEffect(() => {
    const trimmedQuery = query.trim();
    activeQueryRef.current = trimmedQuery;

    if (trimmedQuery === "") {
      setSearchResults([]);
      setIsSearching(false);
      setLastFetchedQuery("");
      return;
    }

    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const results = await communityAPI.listCommunities(4, null, null, trimmedQuery);

        // Only update if this query is still active
        if (activeQueryRef.current === trimmedQuery) {
          setSearchResults(results);
          setLastFetchedQuery(trimmedQuery);
          setIsSearching(false);
        }
      } catch (err) {
        console.error("Search error:", err);
        if (activeQueryRef.current === trimmedQuery) {
          setIsSearching(false);
        }
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const displayedResults = useMemo(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery === "") return [];

    // ONLY show backend results if they match the current query
    if (lastFetchedQuery.toLowerCase() === trimmedQuery.toLowerCase()) {
      return searchResults;
    }

    // Don't show anything while waiting for backend to avoid showing wrong results
    return [];
  }, [query, searchResults, lastFetchedQuery]);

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
        {isSearching ? (
          <Loader2 className="search-icon animate-spin" size={18} />
        ) : (
          <Search className="search-icon" size={18} />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search communities..."
        />
      </div>

      {query !== "" && (
        <div className="results">
          {displayedResults.length === 0 ? (
            isSearching ? (
              <p className="no-results">Searching...</p>
            ) : (
              <p className="no-results">No communities found.</p>
            )
          ) : (
            <>
              {displayedResults.map((c) => (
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
              ))}
              {isSearching && <p className="searching-indicator-mini">Updating results...</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}

