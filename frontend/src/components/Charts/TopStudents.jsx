import React, { useMemo } from 'react';
import './TopStudents.css';

const TopStudents = ({ records, selectedDept, selectedSection }) => {
  const topStudents = useMemo(() => {
    if (!selectedDept || !selectedSection) {
      return [];
    }

    // Calculate attendance percentage for each student
    const studentData = {};

    records
      .filter(r => r.department === selectedDept && r.section === selectedSection)
      .forEach(record => {
        record.students.forEach(student => {
          if (!studentData[student.id]) {
            studentData[student.id] = {
              id: student.id,
              name: student.name,
              enrollmentNumber: student.enrollmentNumber,
              present: 0,
              total: 0
            };
          }

          studentData[student.id].total++;
          if (student.status === 'Present') {
            studentData[student.id].present++;
          }
        });
      });

    // Calculate percentages and sort
    const students = Object.values(studentData)
      .map(s => ({
        ...s,
        percentage: s.total === 0 ? 0 : ((s.present / s.total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 5);

    return students;
  }, [records, selectedDept, selectedSection]);

  if (topStudents.length === 0) {
    return (
      <div className="glass-card">
        <h3>🏆 Top 5 Students</h3>
        <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          Select department and section to view top performers
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <h3>🏆 Top 5 Students by Attendance</h3>
      <div className="top-students-list">
        {topStudents.map((student, index) => (
          <div key={student.id} className="student-rank-item">
            <div className="rank-badge">{index + 1}</div>
            <div className="student-info">
              <div className="student-name">{student.name}</div>
              <div className="student-register">{student.enrollmentNumber}</div>
            </div>
            <div className={`attendance-badge ${student.percentage >= 85 ? 'high' : student.percentage >= 75 ? 'medium' : 'low'}`}>
              {student.percentage}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopStudents;
