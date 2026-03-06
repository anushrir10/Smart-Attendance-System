import React, { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import "./AttendanceChart.css";

const AttendanceChart = ({ records, students }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Calculate student-wise attendance percentages
  const calculateAttendancePercentages = () => {
    const studentStats = {};

    // Initialize all students
    const allStudents = [];
    Object.values(students).forEach(classStudents => {
      if (Array.isArray(classStudents)) {
        allStudents.push(...classStudents);
      }
    });

    allStudents.forEach(student => {
      studentStats[student.id] = {
        id: student.id,
        name: student.name,
        rollNo: student.rollNo,
        present: 0,
        absent: 0,
        od: 0,
        total: 0
      };
    });

    // Calculate from records
    records.forEach(record => {
      record.students.forEach(student => {
        if (studentStats[student.id]) {
          studentStats[student.id].total++;
          if (student.status === "Present") {
            studentStats[student.id].present++;
          } else if (student.status === "Absent") {
            studentStats[student.id].absent++;
          } else if (student.status === "OD") {
            studentStats[student.id].od++;
          }
        }
      });
    });

    // Calculate percentages
    const statsArray = Object.values(studentStats).map(stats => {
      stats.percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
      return stats;
    });

    return statsArray.sort((a, b) => a.name.localeCompare(b.name));
  };

  // Calculate overall attendance stats
  const calculateOverallStats = () => {
    const stats = { present: 0, absent: 0, od: 0, total: 0 };

    records.forEach(record => {
      record.students.forEach(student => {
        stats.total++;
        if (student.status === "Present") {
          stats.present++;
        } else if (student.status === "Absent") {
          stats.absent++;
        } else if (student.status === "OD") {
          stats.od++;
        }
      });
    });

    return stats;
  };

  useEffect(() => {
    if (chartRef.current && records.length > 0) {
      // Destroy existing chart
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext("2d");
      const studentData = calculateAttendancePercentages();

      // Create bar chart for student percentages
      chartInstance.current = new Chart(ctx, {
        type: "bar",
        data: {
          labels: studentData.slice(0, 15).map(s => s.name.split(' ')[0]),
          datasets: [{
            label: "Attendance %",
            data: studentData.slice(0, 15).map(s => s.percentage),
            backgroundColor: studentData.slice(0, 15).map(s => {
              if (s.percentage >= 75) return "rgba(34, 197, 94, 0.8)";
              if (s.percentage >= 60) return "rgba(245, 158, 11, 0.8)";
              return "rgba(239, 68, 68, 0.8)";
            }),
            borderColor: studentData.slice(0, 15).map(s => {
              if (s.percentage >= 75) return "rgba(34, 197, 94, 1)";
              if (s.percentage >= 60) return "rgba(245, 158, 11, 1)";
              return "rgba(239, 68, 68, 1)";
            }),
            borderWidth: 1,
            borderRadius: 4,
            borderSkipped: false,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: "rgba(0, 0, 0, 0.8)",
              padding: 12,
              titleFont: { size: 13, weight: "bold" },
              bodyFont: { size: 12 },
              cornerRadius: 6
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                callback: function(value) {
                  return value + "%";
                }
              }
            },
            x: {
              ticks: {
                maxRotation: 45,
                minRotation: 0
              }
            }
          }
        }
      });
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [records]);

  const studentData = calculateAttendancePercentages();
  const overallStats = calculateOverallStats();

  return (
    <div className="attendance-chart-section">
      <div className="glass-card">
        <h2 className="section-title">📊 Attendance Analytics</h2>

        {records.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📈</div>
            <h3>No Data Available</h3>
            <p>Mark attendance to see analytics and charts</p>
          </div>
        ) : (
          <>
            {/* Overall Stats */}
            <div className="overall-stats">
              <div className="stat-card">
                <div className="stat-value">{overallStats.total}</div>
                <div className="stat-label">Total Records</div>
              </div>
              <div className="stat-card present">
                <div className="stat-value">{overallStats.present}</div>
                <div className="stat-label">Present</div>
              </div>
              <div className="stat-card absent">
                <div className="stat-value">{overallStats.absent}</div>
                <div className="stat-label">Absent</div>
              </div>
              <div className="stat-card od">
                <div className="stat-value">{overallStats.od}</div>
                <div className="stat-label">OD</div>
              </div>
              <div className="stat-card percentage">
                <div className="stat-value">
                  {overallStats.total > 0 ? Math.round((overallStats.present / overallStats.total) * 100) : 0}%
                </div>
                <div className="stat-label">Overall %</div>
              </div>
            </div>

            {/* Chart Container */}
            <div className="chart-container">
              <canvas ref={chartRef} />
            </div>

            {/* Student Details Table */}
            <div className="student-details">
              <h3>Student Performance Details</h3>
              <div className="details-table-container">
                <table className="details-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll No</th>
                      <th>Present</th>
                      <th>Absent</th>
                      <th>OD</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentData.map((student, index) => (
                      <tr key={index}>
                        <td className="student-name">{student.name}</td>
                        <td className="rollno">{student.rollNo}</td>
                        <td className="present-count">{student.present}</td>
                        <td className="absent-count">{student.absent}</td>
                        <td className="od-count">{student.od}</td>
                        <td className="total-count">{student.total}</td>
                        <td>
                          <span className={`status-badge ${student.percentage >= 75 ? 'good' : student.percentage >= 60 ? 'warning' : 'danger'}`}>
                            {student.percentage >= 75 ? '🟢 Good' : student.percentage >= 60 ? '🟡 Average' : '🔴 At Risk'} ({student.percentage}%)
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AttendanceChart;
