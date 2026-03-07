import React, { useState } from 'react';
import './PDFReport.css';

const PDFReport = ({ records }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedClass, setSelectedClass] = useState('');
  const [reportType, setReportType] = useState('summary');
  const [generating, setGenerating] = useState(false);

  const classes = React.useMemo(() => {
    const classSet = new Set();
    records.forEach(record => {
      if (record.class) classSet.add(record.class);
    });
    return Array.from(classSet).sort();
  }, [records]);

  const generatePDF = async () => {
    setGenerating(true);

    try {
      // Filter records based on selection
      const filteredRecords = records.filter(record => {
        const recordMonth = record.date.slice(0, 7);
        const classMatch = !selectedClass || record.class === selectedClass;
        return recordMonth === selectedMonth && classMatch;
      });

      // Generate HTML content for PDF
      const htmlContent = generateHTMLContent(filteredRecords);

      // Create a blob and download
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance-report-${selectedMonth}${selectedClass ? `-${selectedClass}` : ''}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating report. Please try again.');
    }

    setGenerating(false);
  };

  const generateHTMLContent = (filteredRecords) => {
    const studentStats = {};

    filteredRecords.forEach(record => {
      record.students.forEach(student => {
        if (!studentStats[student.id]) {
          studentStats[student.id] = {
            ...student,
            totalClasses: 0,
            attendedClasses: 0,
            absentClasses: 0,
            odClasses: 0
          };
        }
        studentStats[student.id].totalClasses++;
        if (student.status === 'Present') studentStats[student.id].attendedClasses++;
        else if (student.status === 'Absent') studentStats[student.id].absentClasses++;
        else if (student.status === 'OD') studentStats[student.id].odClasses++;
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
        : 0,
      totalPresent: students.reduce((sum, s) => sum + s.attendedClasses, 0),
      totalAbsent: students.reduce((sum, s) => sum + s.absentClasses, 0),
      totalOD: students.reduce((sum, s) => sum + s.odClasses, 0)
    };

    return `
<!DOCTYPE html>
<html>
<head>
    <title>Attendance Report - ${selectedMonth}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #2563EB; padding-bottom: 20px; margin-bottom: 30px; }
        .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
        .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; }
        .summary-card h3 { margin: 0 0 10px 0; color: #6B7280; font-size: 14px; text-transform: uppercase; }
        .summary-card .value { font-size: 24px; font-weight: bold; color: #2563EB; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        th { background: #f8f9fa; font-weight: 600; color: #374151; }
        .good { color: #16A34A; }
        .poor { color: #DC2626; }
        .footer { margin-top: 40px; text-align: center; color: #6B7280; font-size: 12px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>RIT Smart Attendance System</h1>
        <h2>Attendance Report</h2>
        <p>Month: ${selectedMonth} ${selectedClass ? `| Class: ${selectedClass}` : ''}</p>
        <p>Generated on: ${new Date().toLocaleDateString()}</p>
    </div>

    <div class="summary">
        <div class="summary-card">
            <h3>Total Classes</h3>
            <div class="value">${summary.totalClasses}</div>
        </div>
        <div class="summary-card">
            <h3>Total Students</h3>
            <div class="value">${summary.totalStudents}</div>
        </div>
        <div class="summary-card">
            <h3>Average Attendance</h3>
            <div class="value">${summary.averageAttendance}%</div>
        </div>
    </div>

    <h3>Student Attendance Details</h3>
    <table>
        <thead>
            <tr>
                <th>Student Name</th>
                <th>Roll No</th>
                <th>Present</th>
                <th>Absent</th>
                <th>OD</th>
                <th>Total Classes</th>
                <th>Attendance %</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            ${students.map(student => `
                <tr>
                    <td>${student.name}</td>
                    <td>${student.rollNo}</td>
                    <td>${student.attendedClasses}</td>
                    <td>${student.absentClasses}</td>
                    <td>${student.odClasses}</td>
                    <td>${student.totalClasses}</td>
                    <td class="${student.attendancePercentage >= 75 ? 'good' : 'poor'}">${student.attendancePercentage}%</td>
                    <td>${student.attendancePercentage >= 75 ? 'Good' : 'Needs Attention'}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="footer">
        <p>This report was generated by RIT Smart Attendance System</p>
    </div>
</body>
</html>`;
  };

  return (
    <div className="pdf-report">
      <div className="page-header">
        <h1>PDF Report Generator</h1>
        <p>Generate detailed attendance reports in HTML format</p>
      </div>

      <div className="report-config">
        <div className="config-section">
          <h3>Report Configuration</h3>

          <div className="config-grid">
            <div className="config-group">
              <label>Month</label>
              <input
                type="month"
                className="glass-input"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>

            <div className="config-group">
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

            <div className="config-group">
              <label>Report Type</label>
              <select
                className="glass-select"
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                <option value="summary">Summary Report</option>
                <option value="detailed">Detailed Report</option>
              </select>
            </div>
          </div>

          <div className="generate-section">
            <button
              className="glass-button primary"
              onClick={generatePDF}
              disabled={generating}
            >
              {generating ? 'Generating...' : '📄 Generate Report'}
            </button>
          </div>
        </div>

        <div className="preview-section">
          <h3>Report Preview</h3>
          <div className="preview-info">
            <p><strong>Month:</strong> {selectedMonth}</p>
            <p><strong>Class:</strong> {selectedClass || 'All Classes'}</p>
            <p><strong>Type:</strong> {reportType === 'summary' ? 'Summary Report' : 'Detailed Report'}</p>
            <p><strong>Records Found:</strong> {
              records.filter(record => {
                const recordMonth = record.date.slice(0, 7);
                const classMatch = !selectedClass || record.class === selectedClass;
                return recordMonth === selectedMonth && classMatch;
              }).length
            }</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFReport;
