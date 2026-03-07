import React, { useState, useMemo } from 'react';
import './ParentAlerts.css';

const ParentAlerts = ({ alerts = [] }) => {
  const [filterStatus, setFilterStatus] = useState('all'); // all, sent, pending
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest

  const filteredAndSortedAlerts = useMemo(() => {
    let filtered = alerts;

    if (filterStatus !== 'all') {
      filtered = filtered.filter(alert => alert.status === filterStatus);
    }

    let sorted = [...filtered];
    if (sortBy === 'oldest') {
      sorted.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    } else {
      sorted.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    return sorted;
  }, [alerts, filterStatus, sortBy]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent':
        return '#22C55E'; // Green
      case 'pending':
        return '#FACC15'; // Yellow
      case 'failed':
        return '#EF4444'; // Red
      default:
        return '#6B7280'; // Gray
    }
  };

  const getAttendanceColor = (attendance) => {
    const percent = parseInt(attendance);
    if (percent >= 75) return '#22C55E'; // Green
    if (percent >= 50) return '#FACC15'; // Yellow
    return '#EF4444'; // Red
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="parent-alerts-container">
      <div className="alerts-header">
        <h2>📧 Parent Notifications Log</h2>
        <p className="alerts-subtitle">
          {filteredAndSortedAlerts.length} notification{filteredAndSortedAlerts.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="alerts-controls">
        <div className="control-group">
          <label htmlFor="filter-status">Filter by Status:</label>
          <select
            id="filter-status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="control-select"
          >
            <option value="all">All</option>
            <option value="sent">Sent</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="sort-by">Sort by:</label>
          <select
            id="sort-by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="control-select"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      <div className="alerts-list">
        {filteredAndSortedAlerts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No notifications to display</p>
            <small>Parent notifications will appear here</small>
          </div>
        ) : (
          filteredAndSortedAlerts.map((alert, index) => (
            <div key={index} className="alert-item">
              <div className="alert-status" style={{ borderLeftColor: getStatusColor(alert.status) }}>
                <div className="alert-header">
                  <div className="alert-student-info">
                    <h3 className="alert-student-name">{alert.studentName}</h3>
                    <p className="alert-student-id">ID: {alert.studentId}</p>
                  </div>
                  <div className="alert-meta">
                    <span className="alert-time">{formatTime(alert.timestamp)}</span>
                    <span className="alert-status-badge" style={{ backgroundColor: getStatusColor(alert.status) }}>
                      {alert.status.charAt(0).toUpperCase() + alert.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="alert-content">
                  <p className="alert-message">{alert.message}</p>
                </div>

                <div className="alert-details">
                  <div className="detail-item">
                    <span className="detail-label">Attendance:</span>
                    <span className="detail-value" style={{ color: getAttendanceColor(alert.attendance) }}>
                      {alert.attendance}%
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Department:</span>
                    <span className="detail-value">{alert.department || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Guardian Email:</span>
                    <span className="detail-value">{alert.guardianEmail || 'N/A'}</span>
                  </div>
                </div>

                <div className="alert-actions">
                  <button className="action-button">📱 Resend</button>
                  <button className="action-button">👁️ View Student</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="alerts-footer">
        <p className="footer-text">
          📝 Notifications are automatically sent when a student's attendance falls below 75%
        </p>
      </div>
    </div>
  );
};

export default ParentAlerts;
