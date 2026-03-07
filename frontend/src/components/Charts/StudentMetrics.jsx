import React, { useMemo } from 'react';
import './StudentMetrics.css';

const StudentMetrics = ({ records, selectedDept, selectedSection }) => {
  const studentMetrics = useMemo(() => {
    if (!selectedDept || !selectedSection) {
      return { all: [], lowAttendance: [] };
    }

    // Calculate attendance for each student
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
              attended: 0,
              missed: 0,
              total: 0
            };
          }

          studentData[student.id].total++;
          if (student.status === 'Present') {
            studentData[student.id].attended++;
          } else {
            studentData[student.id].missed++;
          }
        });
      });

    // Calculate percentages
    const all = Object.values(studentData)
      .map(s => ({
        ...s,
        percentage: s.total === 0 ? 0 : ((s.attended / s.total) * 100).toFixed(1)
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    // Get low attendance (below 75%)
    const lowAttendance = all.filter(s => s.percentage < 75);

    return { all, lowAttendance };
  }, [records, selectedDept, selectedSection]);

  const getAttendanceClass = (percentage) => {
    if (percentage >= 85) return 'high';
    if (percentage >= 75) return 'medium';
    return 'low';
  };

  return (
    <div>
      {/* Low Attendance Alert */}
      {studentMetrics.lowAttendance.length > 0 && (
        <div className="glass-card alert-card">
          <h3>⚠️ Low Attendance Alert</h3>
          <div className="alert-students">
            {studentMetrics.lowAttendance.map(student => (
              <div key={student.id} className="alert-item">
                <div className="alert-name">{student.name}</div>
                <div className="alert-register">{student.enrollmentNumber}</div>
                <div className={`alert-percentage ${getAttendanceClass(student.percentage)}`}>
                  {student.percentage}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Student Metrics Table */}
      <div className="glass-card metrics-table-card">
        <h3>📊 Student Attendance Metrics</h3>
        {studentMetrics.all.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#666' }}>
            No attendance data available
          </div>
        ) : (
          <div className="metrics-table-wrapper">
            <table className="metrics-table">
              <thead>
                <tr>
                  <th>Register Number</th>
                  <th>Name</th>
                  <th>Classes Attended</th>
                  <th>Classes Missed</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {studentMetrics.all.map(student => (
                  <tr key={student.id} className={`row-${getAttendanceClass(student.percentage)}`}>
                    <td className="register-col">{student.enrollmentNumber}</td>
                    <td className="name-col">{student.name}</td>
                    <td className="number-col">{student.attended}</td>
                    <td className="number-col">{student.missed}</td>
                    <td>
                      <div className={`percentage-badge ${getAttendanceClass(student.percentage)}`}>
                        {student.percentage}%
                      </div>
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

export default StudentMetrics;
