import React, { useState, useMemo } from 'react';
import './MonthlyView.css';

const MonthlyView = ({ records }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedClass, setSelectedClass] = useState('');

  const classes = useMemo(() => {
    const classSet = new Set();
    records.forEach(record => {
      if (record.class) classSet.add(record.class);
    });
    return Array.from(classSet).sort();
  }, [records]);

  const monthlyData = useMemo(() => {
    const filteredRecords = records.filter(record => {
      const recordMonth = record.date.slice(0, 7);
      const classMatch = !selectedClass || record.class === selectedClass;
      return recordMonth === selectedMonth && classMatch;
    });

    const studentStats = {};

    filteredRecords.forEach(record => {
      record.students.forEach(student => {
        if (!studentStats[student.id]) {
          studentStats[student.id] = {
            ...student,
            totalClasses: 0,
            attendedClasses: 0
          };
        }
        studentStats[student.id].totalClasses++;
        if (student.status === 'Present') {
          studentStats[student.id].attendedClasses++;
        }
      });
    });

    const students = Object.values(studentStats).map(student => ({
      ...student,
      attendancePercentage: student.totalClasses > 0
        ? Math.round((student.attendedClasses / student.totalClasses) * 100)
        : 0
    })).sort((a, b) => b.attendancePercentage - a.attendancePercentage);

    const summary = {
      totalClasses: filteredRecords.length,
      totalStudents: students.length,
      averageAttendance: students.length > 0
        ? Math.round(students.reduce((sum, s) => sum + s.attendancePercentage, 0) / students.length)
        : 0
    };

    return { students, summary };
  }, [records, selectedMonth, selectedClass]);

  return (
    <div className="monthly-view">
      <div className="page-header">
        <h1>Monthly Attendance View</h1>
        <p>View attendance statistics for a specific month</p>
      </div>

      <div className="filters-section">
        <div className="filter-row">
          <div className="filter-group">
            <label>Month</label>
            <input
              type="month"
              className="glass-input"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Class (Optional)</label>
            <select
              className="glass-select"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
            >
              <option value="">All Classes</option>
              {classes.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <h3>Total Classes</h3>
          <div className="summary-value">{monthlyData.summary.totalClasses}</div>
        </div>
        <div className="summary-card">
          <h3>Total Students</h3>
          <div className="summary-value">{monthlyData.summary.totalStudents}</div>
        </div>
        <div className="summary-card">
          <h3>Average Attendance</h3>
          <div className="summary-value">{monthlyData.summary.averageAttendance}%</div>
        </div>
      </div>

      <div className="students-table-container">
        <h2>Student Attendance Details</h2>
        {monthlyData.students.length === 0 ? (
          <div className="empty-state">
            <p>No attendance data found for the selected month</p>
          </div>
        ) : (
          <div className="students-table">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Roll No</th>
                  <th>Classes Attended</th>
                  <th>Total Classes</th>
                  <th>Attendance %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.students.map(student => (
                  <tr key={student.id}>
                    <td className="student-name">{student.name}</td>
                    <td>{student.rollNo}</td>
                    <td>{student.attendedClasses}</td>
                    <td>{student.totalClasses}</td>
                    <td>
                      <span className={`percentage ${student.attendancePercentage >= 75 ? 'good' : 'poor'}`}>
                        {student.attendancePercentage}%
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${student.attendancePercentage >= 75 ? 'good' : 'poor'}`}>
                        {student.attendancePercentage >= 75 ? 'Good' : 'Needs Attention'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthlyView;
