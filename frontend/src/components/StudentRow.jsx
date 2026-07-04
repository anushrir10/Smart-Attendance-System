import React from 'react';
import './StudentRow.css';

const StudentRow = ({ student, status, odReason, onStatusChange, onOdReasonChange, onNameClick }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'Present':
        return '#16A34A';
      case 'Absent':
        return '#DC2626';
      case 'OD':
        return '#D97706';
      default:
        return '#6B7280';
    }
  };

  return (
    <div className="student-row">
      <div className="student-info">
        <div
          className="status-indicator"
          style={{ backgroundColor: getStatusColor(status) }}
        ></div>
        <div className="student-details">
          <h3 className="student-name" onClick={() => onNameClick && onNameClick(student)}>{student.name}</h3>
          <p className="student-roll">{student.enrollmentNumber || student.enrollmentNumber || student.rollNo}</p>
        </div>
      </div>

      <div className="attendance-controls">
        <div className="status-buttons">
        <button
          type="button"
          className={`status-button present ${status === 'Present' ? 'active' : ''}`}
          onClick={() => onStatusChange(student.enrollmentNumber, 'Present')}
        >
          Present
        </button>
        <button
          type="button"
          className={`status-button absent ${status === 'Absent' ? 'active' : ''}`}
          onClick={() => onStatusChange(student.enrollmentNumber, 'Absent')}
        >
          Absent
        </button>
        <button
          type="button"
          className={`status-button od ${status === 'OD' ? 'active' : ''}`}
          onClick={() => onStatusChange(student.enrollmentNumber, 'OD')}
        >
          OD
        </button>
        </div>
      </div>

      {status === 'OD' && (
        <div className="od-reason-section">
          <label className="od-label">OD Reason</label>
          <input
            type="text"
            className="glass-input od-input"
            placeholder="Enter reason..."
            value={odReason}
            onChange={(e) => onOdReasonChange(student.enrollmentNumber, e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

export default StudentRow;
