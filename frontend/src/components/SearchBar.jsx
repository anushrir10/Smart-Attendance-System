import React, { useState, useEffect } from "react";
import "./SearchBar.css";

const SearchBar = ({ onSearch, placeholder = "Search students..." }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    // Debounce search to avoid too many API calls
    const timer = setTimeout(() => {
      onSearch(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, onSearch]);

  const handleClear = () => {
    setSearchTerm("");
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <div className="search-bar-section">
      <div className={`search-container ${isFocused ? 'focused' : ''}`}>
        <div className="search-input-wrapper">
          <div className="search-icon">🔍</div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            className="search-input"
          />
          {searchTerm && (
            <button
              className="clear-btn"
              onClick={handleClear}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
        {searchTerm && (
          <div className="search-results">
            <span className="search-indicator">
              Searching for: <strong>"{searchTerm}"</strong>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
