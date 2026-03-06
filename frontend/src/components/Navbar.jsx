import React from 'react';
import './Navbar.css';

const Navbar = ({ currentPage, setCurrentPage }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'attendance', label: 'Attendance', icon: '📝' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'calendar', label: 'Calendar', icon: '📅' },
    { id: 'records', label: 'Records', icon: '📋' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>RIT Smart Attendance System</h1>
        </div>
        <div className="navbar-menu">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`navbar-button ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              <span className="navbar-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
          <button className="navbar-button logout">
            <span className="navbar-icon">🚪</span>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
