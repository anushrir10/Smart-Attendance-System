import React from "react";
import "./Charts.css";

const Charts = ({ students = [], attendanceData = {} }) => {

  const calculatePercentage = (student) => {

    let total = 0;
    let present = 0;

    Object.values(attendanceData).forEach((day) => {

      if (day[student]) {
        total++;

        if (day[student] === "Present") {
          present++;
        }
      }

    });

    if (total === 0) return 0;

    return Math.round((present / total) * 100);
  };

  const getTotalSessions = () => Object.keys(attendanceData).length;

  return (
    <div className="charts-container">

      {students.length === 0 ? (
        <div className="empty-state glass-card">
          <i className="fas fa-inbox"></i>
          <p>No students added yet</p>
        </div>
      ) : Object.keys(attendanceData).length === 0 ? (
        <div className="empty-state glass-card">
          <i className="fas fa-chart-bar"></i>
          <p>Mark attendance to see analytics</p>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="summary-stats">
            <div className="glass-card summary-card">
              <div className="summary-label">Total Sessions</div>
              <div className="summary-value">{getTotalSessions()}</div>
            </div>
            <div className="glass-card summary-card">
              <div className="summary-label">Total Students</div>
              <div className="summary-value">{students.length}</div>
            </div>
          </div>

          {/* Individual Student Cards */}
          <div className="attendance-report">
            {students.map((student, index) => {

              const percentage = calculatePercentage(student);
              const totalPresent = Object.values(attendanceData).filter(day => day[student] === "Present").length;

              return (
                <div key={index} className="student-report-card glass-card">

                  <div className="report-header">
                    <div className="student-info">
                      <i className="fas fa-user"></i>
                      <span className="student-report-name">{student}</span>
                    </div>
                    <div className="percentage-badge">
                      <span className={`percentage-value ${percentage >= 75 ? 'good' : percentage >= 50 ? 'average' : 'poor'}`}>
                        {percentage}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="progress-container">
                    <div
                      className="progress-bar"
                      style={{
                        width: percentage + "%"
                      }}
                    ></div>
                  </div>

                  {/* Stats Row */}
                  <div className="stats-row">
                    <div className="stat-item">
                      <span className="stat-label">Present</span>
                      <span className="stat-value present">{totalPresent}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Sessions</span>
                      <span className="stat-value">{getTotalSessions()}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Absent</span>
                      <span className="stat-value absent">{getTotalSessions() - totalPresent}</span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </>
      )}

    </div>
  );
};

export default Charts;
