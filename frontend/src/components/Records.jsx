import React, { useState } from 'react';
import './Records.css';

const Records = ({ records, onUpdate, onStudentClick }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editStatus, setEditStatus] = useState('');

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.students.some(s =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesMonth = !selectedMonth || record.date.startsWith(selectedMonth);
    return matchesSearch && matchesMonth;
  });

  const handleEditSubmit = async (recordId, studentId) => {
    if (!editStatus) {
      alert('Please select a status');
      return;
    }
    try {
      const response = await fetch(`http://${window.location.hostname}:5000/attendance/${recordId}/student/${studentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: editStatus }),
      });

      if (response.ok) {
        setEditingId(null);
        setEditStatus('');
        onUpdate();
      } else if (response.status === 404) {
        alert('Record not found. It may have been deleted.');
      } else {
        alert('Error updating attendance. Please try again.');
      }
    } catch (error) {
      console.error('Error updating attendance:', error);
      alert('Network error. Please ensure backend is running.');
    }
  };

  const handleDownloadCSV = () => {
    const data = [];
    data.push(['Student Name', 'Roll No', 'Subject', 'Date', 'Status', 'OD Reason']);

    filteredRecords.forEach(record => {
      record.students.forEach(student => {
        data.push([
          student.name,
          student.rollNo || '',
          record.subject || '',
          record.date,
          student.status,
          student.odReason || ''
        ]);
      });
    });

    const csv = data.map(row => row.map(col => `"${col}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="records-page">
      <h1 className="page-title">Attendance Records</h1>

      <div className="filters-toolbar">
        <input
          type="text"
          className="glass-input search-input"
          placeholder="Search by student name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <input
          type="month"
          className="glass-input"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        />
        <button className="glass-button download-btn" onClick={handleDownloadCSV}>
          Download CSV
        </button>
      </div>

      <div className="records-container">
        {filteredRecords.length === 0 ? (
          <div className="empty-state">
            <p>No records found</p>
          </div>
        ) : (
          <div className="records-list">
            {filteredRecords.map((record) => (
              <div key={record._id} className="record-card">
                <div className="record-header">
                  <h3>{record.subject}</h3>
                  <span className="record-date">{new Date(record.date).toLocaleDateString()}</span>
                  <span className="record-class">{record.class}</span>
                </div>

                <table className="record-table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Roll No</th>
                      <th>Status</th>
                      <th>OD Reason</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {record.students.map((student) => (
                      <tr key={`${record._id}-${student.id}`} className={`status-${student.status.toLowerCase()}`}>
                        <td className="student-name clickable-name" onClick={() => onStudentClick && onStudentClick(student)}>{student.name}</td>
                        <td className="roll-no">{student.rollNo}</td>
                        <td className={`status-cell status-${student.status.toLowerCase()}`}>
                          {editingId === `${record._id}-${student.id}` ? (
                            <select
                              className="glass-select"
                              value={editStatus}
                              onChange={(e) => setEditStatus(e.target.value)}
                            >
                              <option value="Present">Present</option>
                              <option value="Absent">Absent</option>
                              <option value="OD">OD</option>
                            </select>
                          ) : (
                            <span className={`status-badge ${student.status.toLowerCase()}`}>
                              {student.status}
                            </span>
                          )}
                        </td>
                        <td className="od-reason">{student.odReason || '-'}</td>
                        <td className="action-cell">
                          {editingId === `${record._id}-${student.id}` ? (
                            <>
                              <button
                                className="btn-small save"
                                onClick={() => handleEditSubmit(record._id, student.id)}
                              >
                                ✓
                              </button>
                              <button
                                className="btn-small cancel"
                                onClick={() => setEditingId(null)}
                              >
                                ✕
                              </button>
                            </>
                          ) : (
                            <button
                              className="btn-small edit"
                              onClick={() => {
                                setEditingId(`${record._id}-${student.id}`);
                                setEditStatus(student.status);
                              }}
                            >
                              ✎
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Records;
