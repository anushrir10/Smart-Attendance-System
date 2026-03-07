import React, { useState } from "react";
import Papa from "papaparse";
import "./AttendanceRecords.css";

const AttendanceRecords = ({ records, students, onEditAttendance, onDownloadCSV }) => {
  const [editingRecord, setEditingRecord] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);

  const handleEditClick = (record, student) => {
    setEditingRecord(record);
    setEditingStudent(student);
  };

  const handleStatusChange = async (newStatus) => {
    if (editingRecord && editingStudent) {
      await onEditAttendance(editingRecord.id, editingStudent.id, newStatus);
      setEditingRecord(null);
      setEditingStudent(null);
    }
  };

  const handleDownloadCSV = () => {
    if (records.length === 0) {
      alert("No attendance records to export");
      return;
    }

    // Prepare CSV data
    const csvData = [];

    records.forEach(record => {
      record.students.forEach(student => {
        // Calculate attendance percentage for this student
        const studentRecords = records.filter(r =>
          r.students.some(s => s.id === student.id)
        );
        const presentCount = studentRecords.filter(r =>
          r.students.find(s => s.id === student.id)?.status === "Present"
        ).length;
        const totalDays = studentRecords.length;
        const percentage = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0;

        csvData.push({
          "Student Name": student.name,
          "Department": record.department,
          "Class": record.class,
          "Subject": record.subject,
          "Date": record.date,
          "Status": student.status,
          "Attendance %": percentage
        });
      });
    });

    // Convert to CSV
    const csv = Papa.unparse(csvData);

    // Download file
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `attendance_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Present": return "present";
      case "Absent": return "absent";
      case "OD": return "od";
      default: return "";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Present": return "🟢";
      case "Absent": return "🔴";
      case "OD": return "🟡";
      default: return "";
    }
  };

  return (
    <div className="attendance-records-section">
      <div className="glass-card">
        <div className="records-header">
          <h2 className="section-title">📋 Attendance Records</h2>
          <button
            className="download-btn"
            onClick={handleDownloadCSV}
            disabled={records.length === 0}
          >
            📥 Download CSV
          </button>
        </div>

        {records.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No Records Found</h3>
            <p>Mark attendance to see records here</p>
          </div>
        ) : (
          <div className="records-table-container">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Department</th>
                  <th>Class</th>
                  <th>Subject</th>
                  <th>Student</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map(record =>
                  record.students.map((student, studentIndex) => (
                    <tr
                      key={`${record.id}-${student.id}`}
                      className={getStatusColor(student.status)}
                    >
                      <td className="date-cell">{record.date}</td>
                      <td className="dept-cell">{record.department}</td>
                      <td className="class-cell">{record.class}</td>
                      <td className="subject-cell">{record.subject}</td>
                      <td className="student-cell">
                        <div className="student-info">
                          <span className="student-name">{student.name}</span>
                          <span className="student-roll">({student.rollNo})</span>
                        </div>
                      </td>
                      <td className="status-cell">
                        {editingRecord?.id === record.id && editingStudent?.id === student.id ? (
                          <div className="status-editor">
                            <button
                              className="status-edit-btn present"
                              onClick={() => handleStatusChange("Present")}
                            >
                              🟢 Present
                            </button>
                            <button
                              className="status-edit-btn absent"
                              onClick={() => handleStatusChange("Absent")}
                            >
                              🔴 Absent
                            </button>
                            <button
                              className="status-edit-btn od"
                              onClick={() => handleStatusChange("OD")}
                            >
                              🟡 OD
                            </button>
                            <button
                              className="cancel-btn"
                              onClick={() => {
                                setEditingRecord(null);
                                setEditingStudent(null);
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span className={`status-badge ${getStatusColor(student.status)}`}>
                            {getStatusIcon(student.status)} {student.status}
                          </span>
                        )}
                      </td>
                      <td className="actions-cell">
                        {!(editingRecord?.id === record.id && editingStudent?.id === student.id) && (
                          <button
                            className="edit-btn"
                            onClick={() => handleEditClick(record, student)}
                          >
                            ✏️ Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {records.length > 0 && (
          <div className="records-summary">
            <div className="summary-item">
              <span className="summary-label">Total Records:</span>
              <span className="summary-value">{records.length}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Total Students:</span>
              <span className="summary-value">
                {new Set(records.flatMap(r => r.students.map(s => s.id))).size}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Date Range:</span>
              <span className="summary-value">
                {records.length > 0 ? `${records[records.length - 1].date} to ${records[0].date}` : 'N/A'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceRecords;
