import { useState, useEffect } from 'react';
import { validateSearchQuery } from '../../utils/validation';

// Search Bar Component with validation
export default function SearchBar({ value, onChange, placeholder = "Search courses..." }) {
  const [localValue, setLocalValue] = useState(value || '');
  const [error, setError] = useState('');

  // Sync with parent value
  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  // Handle input change
  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    
    // Clear error when user types
    if (error) {
      setError('');
    }

    // Update parent immediately (for real-time search)
    onChange(newValue);
  };

  // Handle form submission (if used in a form)
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate search query
    const validation = validateSearchQuery(localValue);
    
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    // Use trimmed value
    if (validation.trimmed !== localValue) {
      setLocalValue(validation.trimmed);
      onChange(validation.trimmed);
    }
  };

  // Handle clear
  const handleClear = () => {
    setLocalValue('');
    setError('');
    onChange('');
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-bar__icon">🔍</div>
      <input
        type="text"
        className={`search-bar__input ${error ? 'search-bar__input--error' : ''}`}
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
      />
      {localValue && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={handleClear}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
      {error && (
        <span className="search-bar__error">{error}</span>
      )}
    </form>
  );
}
