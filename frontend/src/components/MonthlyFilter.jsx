import React, { useState } from "react";
import "./MonthlyFilter.css";

const MonthlyFilter = ({ onMonthChange, currentMonth }) => {
  const [selectedMonth, setSelectedMonth] = useState(currentMonth || "");
  const [isOpen, setIsOpen] = useState(false);

  const months = [
    { value: "", label: "All Months" },
    { value: "2024-01", label: "January 2024" },
    { value: "2024-02", label: "February 2024" },
    { value: "2024-03", label: "March 2024" },
    { value: "2024-04", label: "April 2024" },
    { value: "2024-05", label: "May 2024" },
    { value: "2024-06", label: "June 2024" },
    { value: "2024-07", label: "July 2024" },
    { value: "2024-08", label: "August 2024" },
    { value: "2024-09", label: "September 2024" },
    { value: "2024-10", label: "October 2024" },
    { value: "2024-11", label: "November 2024" },
    { value: "2024-12", label: "December 2024" },
    { value: "2025-01", label: "January 2025" },
    { value: "2025-02", label: "February 2025" },
    { value: "2025-03", label: "March 2025" },
  ];

  const handleMonthSelect = (monthValue) => {
    setSelectedMonth(monthValue);
    onMonthChange(monthValue);
    setIsOpen(false);
  };

  const getCurrentMonthLabel = () => {
    const month = months.find(m => m.value === selectedMonth);
    return month ? month.label : "Select Month";
  };

  return (
    <div className="monthly-filter-section">
      <div className="filter-container">
        <label className="filter-label">📅 Filter by Month</label>
        <div className={`dropdown ${isOpen ? 'open' : ''}`}>
          <button
            className="dropdown-toggle"
            onClick={() => setIsOpen(!isOpen)}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span className="selected-month">{getCurrentMonthLabel()}</span>
            <span className="dropdown-arrow">{isOpen ? '▲' : '▼'}</span>
          </button>

          {isOpen && (
            <div className="dropdown-menu">
              {months.map((month) => (
                <button
                  key={month.value}
                  className={`dropdown-item ${selectedMonth === month.value ? 'active' : ''}`}
                  onClick={() => handleMonthSelect(month.value)}
                >
                  {month.label}
                  {selectedMonth === month.value && <span className="checkmark">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {selectedMonth && (
          <button
            className="clear-filter-btn"
            onClick={() => handleMonthSelect("")}
            aria-label="Clear month filter"
          >
            ✕ Clear Filter
          </button>
        )}
      </div>
    </div>
  );
};

export default MonthlyFilter;
