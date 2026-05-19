import React from 'react';

const Filters = ({ filters, setFilters, theme }) => {
  const selectStyle = {
    padding: '5px 10px',
    borderRadius: '5px',
    border: `1px solid ${theme.border}`,
    backgroundColor: theme.card,
    color: theme.text
  };

  return (
    <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', backgroundColor: theme.card, padding: '15px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label style={{ fontWeight: 'bold', color: theme.text }}>Year:</label>
        <select 
          value={filters.year} 
          onChange={(e) => setFilters({...filters, year: e.target.value})}
          style={selectStyle}
        >
          <option value="All">All Years</option>
          <option value="2010">2010</option>
          <option value="2011">2011</option>
          <option value="2012">2012</option>
          <option value="2013">2013</option>
          <option value="2014">2014</option>
        </select>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label style={{ fontWeight: 'bold', color: theme.text }}>Category:</label>
        <select 
          value={filters.category} 
          onChange={(e) => setFilters({...filters, category: e.target.value})}
          style={selectStyle}
        >
          <option value="All">All Categories</option>
          <option value="Bikes">Bikes</option>
          <option value="Accessories">Accessories</option>
          <option value="Clothing">Clothing</option>
          <option value="Components">Components</option>
        </select>
      </div>
    </div>
  );
};

export default Filters;