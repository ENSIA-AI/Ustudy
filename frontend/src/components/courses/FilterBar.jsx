export default function FilterBar({ filters, onFilterChange }) {
  const categories = ['All', 'Web Development', 'Data Science', 'Design', 'Mobile Development', 'DevOps'];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const prices = ['All', 'Free', 'Paid'];

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <label className="filter-label">Category</label>
        <select
          className="filter-select"
          value={filters.category || 'All'}
          onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
        >
          {categories.map(cat => (
            <option key={cat} value={cat === 'All' ? '' : cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Difficulty</label>
        <select
          className="filter-select"
          value={filters.difficulty || 'All'}
          onChange={(e) => onFilterChange({ ...filters, difficulty: e.target.value })}
        >
          {difficulties.map(diff => (
            <option key={diff} value={diff === 'All' ? '' : diff}>{diff}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Price</label>
        <select
          className="filter-select"
          value={filters.price || 'All'}
          onChange={(e) => onFilterChange({ ...filters, price: e.target.value })}
        >
          {prices.map(price => (
            <option key={price} value={price === 'All' ? '' : price}>{price}</option>
          ))}
        </select>
      </div>

      <button
        className="filter-reset"
        onClick={() => onFilterChange({ category: '', difficulty: '', price: '' })}
      >
        Reset Filters
      </button>
    </div>
  );
}

