import React from 'react';
import './Filters.css';

const Filters = ({
  departments,
  sections,
  subjects,
  selectedDept,
  selectedSection,
  selectedSubject,
  onDeptChange,
  onSectionChange,
  onSubjectChange,
  searchTerm,
  onSearchChange
}) => {
  return (
    <div className="filters-section glass-card">
      <div className="filter-row">
        <div className="filter-group">
          <label>Department</label>
          <select
            className="glass-select"
            value={selectedDept}
            onChange={e => onDeptChange(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Section</label>
          <select
            className="glass-select"
            value={selectedSection}
            onChange={e => onSectionChange(e.target.value)}
            disabled={!selectedDept}
          >
            <option value="">All Sections</option>
            {sections.map(sec => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Subject</label>
          <select
            className="glass-select"
            value={selectedSubject}
            onChange={e => onSubjectChange(e.target.value)}
            disabled={!selectedDept}
          >
            <option value="">Select Subject</option>
            {subjects.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
        </div>
        <div className="filter-group search-group">
          <label>Search Student</label>
          <input
            type="text"
            className="glass-input"
            placeholder="Name or Reg No..."
            value={searchTerm}
            onChange={e => onSearchChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default Filters;
