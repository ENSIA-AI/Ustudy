export default function Filters({
  categories,
  statuses,
  filterCategory,
  filterStatus,
  onCategoryChange,
  onStatusChange,
  onClear,
}) {
  return (
    <div className="filters">
      <label className="filters__group">
        <span>Category</span>
        <select
          className="select"
          value={filterCategory}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="filters__group">
        <span>Status</span>
        <select
          className="select"
          value={filterStatus}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      <button type="button" className="button" onClick={onClear}>
        Clear filters
      </button>
    </div>
  );
}
