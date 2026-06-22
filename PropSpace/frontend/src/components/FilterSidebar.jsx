import { useState } from 'react';

const PROPERTY_TYPES = ['Apartment', 'House', 'Studio'];

export default function FilterSidebar({ onApply, initialFilters = {} }) {
  const [filters, setFilters] = useState({
    city: initialFilters.city || '',
    minPrice: initialFilters.minPrice || '',
    maxPrice: initialFilters.maxPrice || '',
    propertyType: initialFilters.propertyType || '',
  });

  const handleChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onApply(filters);
  };

  const handleReset = () => {
    const cleared = { city: '', minPrice: '', maxPrice: '', propertyType: '' };
    setFilters(cleared);
    onApply(cleared);
  };

  return (
    <form className="filter-sidebar" onSubmit={handleSubmit}>
      <h3 className="filter-title">Search &amp; Filter</h3>

      <div className="field">
        <label className="field-label">City</label>
        <input
          name="city"
          value={filters.city}
          onChange={handleChange}
          placeholder="e.g. Buea"
          className="field-input"
        />
      </div>

      <div className="field">
        <label className="field-label">Property type</label>
        <select
          name="propertyType"
          value={filters.propertyType}
          onChange={handleChange}
          className="field-input"
        >
          <option value="">All types</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-price-row">
        <div className="field">
          <label className="field-label">Min price</label>
          <input
            name="minPrice"
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={handleChange}
            className="field-input"
          />
        </div>
        <div className="field">
          <label className="field-label">Max price</label>
          <input
            name="maxPrice"
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={handleChange}
            className="field-input"
          />
        </div>
      </div>

      <div className="filter-actions">
        <button type="submit" className="btn btn-primary btn-block">
          Apply filters
        </button>
        <button type="button" className="btn btn-secondary btn-block" onClick={handleReset}>
          Reset
        </button>
      </div>
    </form>
  );
}
