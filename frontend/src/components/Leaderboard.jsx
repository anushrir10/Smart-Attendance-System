import React, { useMemo, useState } from 'react';
import studentsData from '../data/students';
import './Leaderboard.css';

const Leaderboard = ({ records, department: propDept, section: propSection }) => {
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

  const topStudents = useMemo(() => {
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

    return Object.values(studentData)
      .map(s => ({
        ...s,
        percentage: s.total === 0 ? 0 : ((s.attended / s.total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 10);
  }, [records, department, section]);

  const getMedalEmoji = (rank) => {
    switch(rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '';
    }
  };

  return (
    <div className="leaderboard-page">
      <div className="page-header">
        <h1>🏆 Class Leaderboard</h1>
        <p>Top 10 students ranked by attendance percentage</p>
      </div>

      {!propDept && !propSection && (
        <div className="leaderboard-filters">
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

      {topStudents.length === 0 ? (
        <div className="empty-state">
          <p>📊 No attendance data available yet</p>
        </div>
      ) : (
        <div className="leaderboard-container">
          <div className="leaderboard-header">
            <h2>Top Performers</h2>
            <p className="header-subtitle">{topStudents.length} students</p>
          </div>

          <div className="leaderboard-list">
            {topStudents.map((student, index) => (
              <div key={student.id} className={`leaderboard-item rank-${index + 1}`}>
                <div className="rank-badge">
                  {getMedalEmoji(index + 1)}
                  <span className="rank-number">{index + 1}</span>
                </div>

                <div className="student-info-board">
                  <h3 className="student-name-board">{student.name}</h3>
                  <p className="student-register-board">{student.enrollmentNumber}</p>
                </div>

                <div className="attendance-percent">
                  <div className="percent-value">{student.percentage}%</div>
                  <div className="percent-bar">
                    <div 
                      className="percent-fill" 
                      style={{ width: `${student.percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
