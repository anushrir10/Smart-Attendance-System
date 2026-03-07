import React from 'react';
import './Navbar.css';

const Navbar = ({ currentPage, setCurrentPage, darkMode, setDarkMode, parentAlerts = [] }) => {

  const navItems = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'academic-management', label: 'Academic Management', icon: '🎓', submenu: [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'attendance', label: 'Attendance' },
      { id: 'analytics', label: 'Analytics' },
      { id: 'qr-scanner', label: 'QR Scanner' },
      { id: 'monthly-view', label: 'Monthly View' },
      { id: 'heatmap-calendar', label: 'Heatmap Calendar' }
    ]},
    { id: 'advanced', label: 'Advanced', icon: '📈', submenu: [
      { id: 'monthly-report', label: 'Monthly Report' },
      { id: 'alerts', label: 'Attendance Alerts' },
      { id: 'parent-alerts', label: 'Parent Notifications' },
      { id: 'leaderboard', label: 'Leaderboard' },
      { id: 'reports', label: 'Reports' }
    ]},
    { id: 'admin', label: 'Admin', icon: '⚙️' }
  ];

  const handleLogout = () => {
    // Temporarily disabled for debugging
    alert('Logout functionality temporarily disabled for debugging');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>RIT Smart Attendance System</h1>
        </div>
        <div className="navbar-menu">
          {navItems.map(item => (
            <div key={item.id} className="navbar-item">
              {item.submenu ? (
                <div className="navbar-dropdown">
                  <button className="navbar-button dropdown-toggle">
                    <span className="navbar-icon">{item.icon}</span>
                    {item.label}
                    <span className="dropdown-arrow">▼</span>
                  </button>
                  <div className="dropdown-menu">
                    {item.submenu.map(subItem => (
                      <button
                        key={subItem.id}
                        className={`navbar-button submenu ${currentPage === subItem.id ? 'active' : ''}`}
                        onClick={() => setCurrentPage(subItem.id)}
                      >
                        {subItem.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  className={`navbar-button ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => setCurrentPage(item.id)}
                >
                  <span className="navbar-icon">{item.icon}</span>
                  {item.label}
                </button>
              )}
            </div>
          ))}
          
          <div className="navbar-controls">
            {parentAlerts.length > 0 && (
              <div className="alerts-indicator" title={`${parentAlerts.length} parent alerts`}>
                📧 {parentAlerts.length}
              </div>
            )}
            
            <button 
              className="navbar-button dark-mode-toggle"
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? 'Light Mode' : 'Dark Mode'}
            >
              <span className="navbar-icon">{darkMode ? '☀️' : '🌙'}</span>
            </button>
            
            <button className="navbar-button logout" onClick={handleLogout}>
              <span className="navbar-icon">🚪</span>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
