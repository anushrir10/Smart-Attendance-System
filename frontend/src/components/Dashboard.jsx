import React, { useState, useEffect } from "react";
import AttendanceChart from "./AttendanceChart";
import "./Dashboard.css";

export default function Dashboard({ dept, classSelected, subject, attendanceData = [] }) {
  const [dashboardStats, setDashboardStats] = useState({
    totalPresent: 0,
    totalAbsent: 0,
    totalOD: 0,
    classAttendancePercent: 0,
    topStudents: [],
    bottomStudents: [],
    subjectWiseAttendance: {}
  });

  useEffect(() => {
    calculateDashboardStats();
  }, [attendanceData, classSelected]);

  const calculateDashboardStats = () => {
    if (!Array.isArray(attendanceData) || attendanceData.length === 0) {
      return;
    }

    let totalPresent = 0;
    let totalAbsent = 0;
    let totalOD = 0;
    let studentStats = {};
    let subjectStats = {};

    // Aggregate data
    attendanceData.forEach(record => {
      if (record.class !== classSelected) return;

      record.students?.forEach(student => {
        if (!studentStats[student.name]) {
          studentStats[student.name] = { present: 0, absent: 0, od: 0, total: 0 };
        }

        if (student.status === "Present") {
          totalPresent++;
          studentStats[student.name].present++;
        } else if (student.status === "Absent") {
          totalAbsent++;
          studentStats[student.name].absent++;
        } else if (student.status === "OD") {
          totalOD++;
          studentStats[student.name].od++;
        }
        studentStats[student.name].total++;
      });

      // Subject-wise stats
      if (!subjectStats[record.subject]) {
        subjectStats[record.subject] = { present: 0, total: 0 };
      }
      record.students?.forEach(student => {
        if (student.status === "Present") {
          subjectStats[record.subject].present++;
        }
        subjectStats[record.subject].total++;
      });
    });

    // Calculate percentages and sort
    const studentPercentages = Object.entries(studentStats).map(([name, stats]) => ({
      name,
      percentage: stats.total > 0 ? (stats.present / stats.total) * 100 : 0,
      present: stats.present,
      total: stats.total
    }));

    const sortedByPercentage = [...studentPercentages].sort((a, b) => b.percentage - a.percentage);
    const topStudents = sortedByPercentage.slice(0, 5);
    const bottomStudents = sortedByPercentage.slice(-5).reverse();

    const totalRecords = totalPresent + totalAbsent + totalOD;
    const classPercent = totalRecords > 0 ? (totalPresent / totalRecords) * 100 : 0;

    setDashboardStats({
      totalPresent,
      totalAbsent,
      totalOD,
      classAttendancePercent: Math.round(classPercent * 100) / 100,
      topStudents,
      bottomStudents,
      subjectWiseAttendance: subjectStats
    });
  };

  if (!classSelected || attendanceData.length === 0) {
    return (
      <div className="dashboard-empty">
        <div className="empty-icon">📊</div>
        <h3>No Data Available</h3>
        <p>Start marking attendance to see analytics here.</p>
      </div>
    );
  }

  const subjectLabels = Object.keys(dashboardStats.subjectWiseAttendance);
  const subjectValues = subjectLabels.map(subject => {
    const stats = dashboardStats.subjectWiseAttendance[subject];
    return stats.total > 0 ? (stats.present / stats.total) * 100 : 0;
  });

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>📊 Analytics Dashboard</h2>
        <p className="dashboard-subtitle">{classSelected} {subject ? `- ${subject}` : ""}</p>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">✓</div>
          <div className="metric-content">
            <div className="metric-label">Total Present</div>
            <div className="metric-value">{dashboardStats.totalPresent}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">✕</div>
          <div className="metric-content">
            <div className="metric-label">Total Absent</div>
            <div className="metric-value">{dashboardStats.totalAbsent}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">↗</div>
          <div className="metric-content">
            <div className="metric-label">On Duty</div>
            <div className="metric-value">{dashboardStats.totalOD}</div>
          </div>
        </div>

        <div className="metric-card highlight">
          <div className="metric-icon">📈</div>
          <div className="metric-content">
            <div className="metric-label">Class Attendance</div>
            <div className="metric-value">{dashboardStats.classAttendancePercent}%</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {subjectLabels.length > 0 && (
          <AttendanceChart
            type="bar"
            title="Subject-wise Attendance"
            labels={subjectLabels}
            values={subjectValues}
            height={300}
          />
        )}

        <AttendanceChart
          type="doughnut"
          title="Overall Attendance"
          labels={["Present", "Absent", "OD"]}
          values={[
            dashboardStats.totalPresent,
            dashboardStats.totalAbsent,
            dashboardStats.totalOD
          ]}
          colors={["#4caf50", "#f44336", "#ff9800"]}
          height={300}
        />
      </div>

      {/* Top & Bottom Students */}
      <div className="students-table-grid">
        <div className="students-section">
          <h3>⭐ Most Regular Students</h3>
          <div className="students-list">
            {dashboardStats.topStudents.map((student, index) => (
              <div key={index} className="student-row">
                <span className="rank">{index + 1}</span>
                <div className="student-details">
                  <span className="name">{student.name}</span>
                  <span className="percent">{student.percentage.toFixed(1)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${student.percentage}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="students-section">
          <h3>⚠️ Needs Improvement</h3>
          <div className="students-list">
            {dashboardStats.bottomStudents.map((student, index) => (
              <div key={index} className="student-row">
                <span className="rank">{index + 1}</span>
                <div className="student-details">
                  <span className="name">{student.name}</span>
                  <span className="percent">{student.percentage.toFixed(1)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill at-risk" style={{ width: `${student.percentage}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
