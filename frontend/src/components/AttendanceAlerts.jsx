import React, { useMemo, useState } from 'react';
import studentsData from '../data/students';
import './AttendanceAlerts.css';

const AttendanceAlerts = ({ records, department: propDept, section: propSection }) => {
  const [department, setDepartment] = useState(propDept || '');
  const [section, setSection] = useState(propSection || '');

  const departments = useMemo(() => {
    return Array.from(new Set(studentsData.map(s => s.department))).sort();
  }, []);

  const sections = useMemo(() => {
    if (!department) return [];
    return Array.from(new Set(studentsData
      .filter(s => s.department === department)
      .map(s => s.section))).sort();
  }, [department]);

  const lowAttendanceStudents = useMemo(() => {
    let filteredRecords = records;

    if (department) {
      filteredRecords = filteredRecords.filter(r => r.department === department);
    }
    if (section) {
      filteredRecords = filteredRecords.filter(r => r.section === section);
    }

    const studentData = {};

    filteredRecords.forEach(record => {
      record.students.forEach(student => {
        if (!studentData[student.id]) {
          studentData[student.id] = {
            id: student.id,
            name: student.name,
            enrollmentNumber: student.enrollmentNumber,
            attended: 0,
            total: 0
          };
        }

        studentData[student.id].total++;
        if (student.status === 'Present') {
          studentData[student.id].attended++;
        }
      });
    });

    // Filter students below 75%
    return Object.values(studentData)
      .map(s => ({
        ...s,
        percentage: s.total === 0 ? 0 : ((s.attended / s.total) * 100).toFixed(1)
      }))
      .filter(s => s.percentage < 75)
      .sort((a, b) => a.percentage - b.percentage);
  }, [records, department, section]);

  return (
    <div className="alerts-page">
      <div className="page-header">
        <h1>⚠️ Attendance Alerts</h1>
        <p>Monitor students with attendance below 75%</p>
      </div>

      {!propDept && !propSection && (
        <div className="alerts-filters">
          <div className="filter-group">
            <label>Department:</label>
            <select
              className="glass-select"
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setSection('');
              }}
            >
              <option value="">-- All Departments --</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label>Section:</label>
            <select
              className="glass-select"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              disabled={!department}
            >
              <option value="">-- All Sections --</option>
              {sections.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      )}

      {lowAttendanceStudents.length === 0 ? (
        <div className="empty-state">
          <p>✅ No students with low attendance!</p>
        </div>
      ) : (
        <div className="alerts-container">
          <div className="alerts-header">
            <span className="alert-icon">⚠️</span>
            <h2>{lowAttendanceStudents.length} Student(s) at Risk</h2>
          </div>

          <div className="alerts-grid">
            {lowAttendanceStudents.map(student => (
              <div key={student.id} className="alert-card">
                <div className="alert-badge">
                  <span className="percentage">{student.percentage}%</span>
                </div>
                <div className="alert-details">
                  <h4 className="student-name">{student.name}</h4>
                  <p className="student-register">{student.enrollmentNumber}</p>
                  <p className="attendance-info">
                    {student.attended} of {student.total} classes attended
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceAlerts;
