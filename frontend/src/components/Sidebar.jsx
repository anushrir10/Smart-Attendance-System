import React from "react";
import "./Sidebar.css";

export default function Sidebar({ activeMenu, setActiveMenu }) {
  const menuItems = [
    {
      id: "attendance",
      label: "Mark Attendance",
      icon: "✓",
      description: "Record student attendance"
    },
    {
      id: "view",
      label: "View Attendance",
      icon: "👁",
      description: "View attendance records"
    },
    {
      id: "dashboard",
      label: "Analytics Dashboard",
      icon: "📊",
      description: "Class analytics & statistics"
    },
    {
      id: "student-analytics",
      label: "Student Analysis",
      icon: "📈",
      description: "Individual student analytics"
    }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Menu</h2>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`sidebar-item ${activeMenu === item.id ? "active" : ""}`}
            onClick={() => setActiveMenu(item.id)}
            title={item.description}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-info">
          <p>Smart Attendance System</p>
          <small>v1.0</small>
        </div>
      </div>
    </aside>
  );
}
