import { useState, useEffect } from 'react';
import { validateSearchQuery } from '../../utils/validation';

export default function SearchBar({ value, onChange, placeholder = "Search courses..." }) {
  const [localValue, setLocalValue] = useState(value || '');
  const [error, setError] = useState('');

  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);


  const handleChange = (e) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    
  
    if (error) {
      setError('');
    }

    onChange(newValue);
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    
    
    const validation = validateSearchQuery(localValue);
    
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }


    if (validation.trimmed !== localValue) {
      setLocalValue(validation.trimmed);
      onChange(validation.trimmed);
    }
  };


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
