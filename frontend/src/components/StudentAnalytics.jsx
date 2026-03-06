import React, { useState, useEffect } from "react";
import AttendanceChart from "./AttendanceChart";
import "./StudentAnalytics.css";

export default function StudentAnalytics({ dept, classSelected, attendanceData = [] }) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentAnalytics, setStudentAnalytics] = useState(null);

  useEffect(() => {
    extractStudents();
  }, [attendanceData, classSelected]);

  const extractStudents = () => {
    if (!Array.isArray(attendanceData) || attendanceData.length === 0) {
      setStudents([]);
      setSelectedStudent(null);
      return;
    }

    const studentSet = new Map();
    
    attendanceData.forEach(record => {
      if (record.class !== classSelected) return;
      
      record.students?.forEach(student => {
        if (!studentSet.has(student.id)) {
          studentSet.set(student.id, {
            id: student.id,
            name: student.name,
            rollNo: student.rollNo
          });
        }
      });
    });

    const studentsList = Array.from(studentSet.values());
    setStudents(studentsList);
    
    if (studentsList.length > 0 && !selectedStudent) {
      setSelectedStudent(studentsList[0]);
    }
  };

  useEffect(() => {
    if (selectedStudent) {
      calculateStudentAnalytics(selectedStudent);
    }
  }, [selectedStudent, attendanceData, classSelected]);

  const calculateStudentAnalytics = (student) => {
    const records = attendanceData.filter(r => r.class === classSelected);
    
    let totalRecords = 0;
    let presentCount = 0;
    let absentCount = 0;
    let odCount = 0;
    const subjectData = {};
    const dateData = {};

    records.forEach(record => {
      const studentRecord = record.students?.find(s => s.id === student.id);
      
      if (studentRecord) {
        totalRecords++;
        
        if (studentRecord.status === "Present") {
          presentCount++;
        } else if (studentRecord.status === "Absent") {
          absentCount++;
        } else if (studentRecord.status === "OD") {
          odCount++;
        }

        // Subject-wise data
        if (!subjectData[record.subject]) {
          subjectData[record.subject] = { present: 0, total: 0 };
        }
        subjectData[record.subject].total++;
        if (studentRecord.status === "Present") {
          subjectData[record.subject].present++;
        }

        // Date-wise data for trend
        if (!dateData[record.date]) {
          dateData[record.date] = { present: 0, total: 0 };
        }
        dateData[record.date].total++;
        if (studentRecord.status === "Present") {
          dateData[record.date].present++;
        }
      }
    });

    const overallPercent = totalRecords > 0 ? (presentCount / totalRecords) * 100 : 0;

    const subjectLabels = Object.keys(subjectData);
    const subjectPercentages = subjectLabels.map(subject => {
      const data = subjectData[subject];
      return data.total > 0 ? (data.present / data.total) * 100 : 0;
    });

    const dateLabels = Object.keys(dateData).sort();
    const trendPercentages = dateLabels.map(date => {
      const data = dateData[date];
      return data.total > 0 ? (data.present / data.total) * 100 : 0;
    });

    setStudentAnalytics({
      student,
      overallPercent: Math.round(overallPercent * 100) / 100,
      presentCount,
      absentCount,
      odCount,
      totalRecords,
      subjectData,
      subjectLabels,
      subjectPercentages,
      dateLabels,
      trendPercentages,
      riskLevel: getRiskLevel(overallPercent)
    });
  };

  const getRiskLevel = (percentage) => {
    if (percentage < 60) return "CRITICAL";
    if (percentage < 75) return "AT_RISK";
    return "SAFE";
  };

  if (!classSelected || students.length === 0) {
    return (
      <div className="analytics-empty">
        <div className="empty-icon">👤</div>
        <h3>No Student Data</h3>
        <p>Start marking attendance to view student analytics.</p>
      </div>
    );
  }

  return (
    <div className="student-analytics-container">
      <div className="analytics-header">
        <h2>👤 Student Analysis</h2>
        <p className="analytics-subtitle">Individual attendance insights for {classSelected}</p>
      </div>

      {/* Student Selector */}
      <div className="student-selector-card">
        <label htmlFor="student-select">Select Student:</label>
        <select
          id="student-select"
          className="student-select"
          value={selectedStudent?.id || ""}
          onChange={(e) => {
            const student = students.find(s => s.id === parseInt(e.target.value));
            setSelectedStudent(student);
          }}
        >
          <option value="">Choose a student...</option>
          {students.map(student => (
            <option key={student.id} value={student.id}>
              {student.name} ({student.rollNo})
            </option>
          ))}
        </select>
      </div>

      {studentAnalytics && (
        <>
          {/* Student Info & Overall Stats */}
          <div className="student-info-card">
            <div className="student-header">
              <div className="student-avatar">{studentAnalytics.student.name.charAt(0)}</div>
              <div className="student-header-content">
                <h3>{studentAnalytics.student.name}</h3>
                <p>{studentAnalytics.student.rollNo}</p>
              </div>
              <div className={`risk-badge ${studentAnalytics.riskLevel.toLowerCase()}`}>
                {studentAnalytics.riskLevel}
              </div>
            </div>

            <div className="overall-stats">
              <div className="stat">
                <div className="stat-icon">✓</div>
                <div className="stat-info">
                  <div className="stat-label">Present</div>
                  <div className="stat-value">{studentAnalytics.presentCount}</div>
                </div>
              </div>
              <div className="stat">
                <div className="stat-icon">✕</div>
                <div className="stat-info">
                  <div className="stat-label">Absent</div>
                  <div className="stat-value">{studentAnalytics.absentCount}</div>
                </div>
              </div>
              <div className="stat">
                <div className="stat-icon">↗</div>
                <div className="stat-info">
                  <div className="stat-label">OD</div>
                  <div className="stat-value">{studentAnalytics.odCount}</div>
                </div>
              </div>
              <div className="stat highlight">
                <div className="stat-icon">%</div>
                <div className="stat-info">
                  <div className="stat-label">Overall</div>
                  <div className="stat-value">{studentAnalytics.overallPercent}%</div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="analytics-charts">
            <AttendanceChart
              type="bar"
              title="Subject-wise Attendance"
              labels={studentAnalytics.subjectLabels}
              values={studentAnalytics.subjectPercentages}
              height={300}
            />

            {studentAnalytics.dateLabels.length > 0 && (
              <AttendanceChart
                type="line"
                title="Attendance Trend"
                labels={studentAnalytics.dateLabels}
                values={studentAnalytics.trendPercentages}
                height={300}
              />
            )}

            <AttendanceChart
              type="pie"
              title="Present vs Absent vs OD"
              labels={["Present", "Absent", "OD"]}
              values={[
                studentAnalytics.presentCount,
                studentAnalytics.absentCount,
                studentAnalytics.odCount
              ]}
              colors={["#4caf50", "#f44336", "#ff9800"]}
              height={300}
            />

            {studentAnalytics.subjectLabels.length > 0 && (
              <AttendanceChart
                type="doughnut"
                title="Subject Coverage"
                labels={studentAnalytics.subjectLabels}
                values={studentAnalytics.subjectLabels.map(subject => 
                  studentAnalytics.subjectData[subject].total
                )}
                height={300}
              />
            )}
          </div>

          {/* Subject Details */}
          {Object.keys(studentAnalytics.subjectData).length > 0 && (
            <div className="subject-details-card">
              <h3>📚 Subject-wise Breakdown</h3>
              <div className="subject-table">
                <div className="subject-header">
                  <div className="col-name">Subject</div>
                  <div className="col-present">Present</div>
                  <div className="col-total">Total</div>
                  <div className="col-percent">Percentage</div>
                </div>
                {studentAnalytics.subjectLabels.map(subject => {
                  const data = studentAnalytics.subjectData[subject];
                  const percent = data.total > 0 ? (data.present / data.total) * 100 : 0;
                  return (
                    <div key={subject} className="subject-row">
                      <div className="col-name">{subject}</div>
                      <div className="col-present">{data.present}</div>
                      <div className="col-total">{data.total}</div>
                      <div className="col-percent">
                        <span className={percent >= 75 ? "good" : percent >= 60 ? "warning" : "danger"}>
                          {percent.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
