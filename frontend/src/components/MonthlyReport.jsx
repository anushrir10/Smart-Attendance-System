import React, { useState, useMemo } from 'react';
import Filters from './Filters';
import studentsData from '../data/students';
import './MonthlyReport.css';

const MonthlyReport = ({ records }) => {
  const [department, setDepartment] = useState('');
  const [section, setSection] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const departments = useMemo(() => {
    return Array.from(new Set(studentsData.map(s => s.department))).sort();
  }, []);

  const sections = useMemo(() => {
    if (!department) return [];
    return Array.from(new Set(studentsData
      .filter(s => s.department === department)
      .map(s => s.section))).sort();
  }, [department]);

  const filteredStudents = useMemo(() => {
    let list = studentsData;
    if (department) list = list.filter(s => s.department === department);
    if (section) list = list.filter(s => s.section === section);
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [department, section]);

  const reportData = useMemo(() => {
    if (!department || !section) return [];

    const monthRecords = records.filter(r => 
      r.date.startsWith(selectedMonth) &&
      r.department === department &&
      r.section === section
    );

    return filteredStudents.map(student => {
      const studentRecords = monthRecords.flatMap(r =>
        r.students.filter(s => s.id === student.id)
      );

      const present = studentRecords.filter(s => s.status === 'Present').length;
      const absent = studentRecords.filter(s => s.status === 'Absent').length;
      const od = studentRecords.filter(s => s.status === 'OD').length;
      const total = studentRecords.length;
      const percentage = total ? Math.round((present / total) * 100) : 0;

      return {
        id: student.id,
        name: student.name,
        enrollmentNumber: student.enrollmentNumber,
        total,
        present,
        absent,
        od,
        percentage
      };
    });
  }, [records, department, section, selectedMonth, filteredStudents]);

  const downloadCSV = () => {
    if (reportData.length === 0) {
      alert('No data to download');
      return;
    }

    const csvContent = [
      ['Monthly Attendance Report', selectedMonth],
      ['Department', department],
      ['Section', section],
      [],
      ['Roll Number', 'Name', 'Total Classes', 'Present', 'Absent', 'OD', 'Attendance %'],
      ...reportData.map(r => [
        r.enrollmentNumber,
        r.name,
        r.total,
        r.present,
        r.absent,
        r.od,
        r.percentage + '%'
      ]),
      [],
      ['Total', '', reportData.reduce((sum, r) => sum + r.total, 0), reportData.reduce((sum, r) => sum + r.present, 0), reportData.reduce((sum, r) => sum + r.absent, 0), reportData.reduce((sum, r) => sum + r.od, 0), Math.round(reportData.reduce((sum, r) => sum + r.percentage, 0) / reportData.length) + '%']
    ]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
    element.setAttribute('download', `attendance_report_${department}_${section}_${selectedMonth}.csv`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const stats = useMemo(() => {
    if (reportData.length === 0) return { totalPresent: 0, totalAbsent: 0, totalOD: 0, avgPercentage: 0 };
    
    const totalPresent = reportData.reduce((sum, r) => sum + r.present, 0);
    const totalAbsent = reportData.reduce((sum, r) => sum + r.absent, 0);
    const totalOD = reportData.reduce((sum, r) => sum + r.od, 0);
    const avgPercentage = Math.round(reportData.reduce((sum, r) => sum + r.percentage, 0) / reportData.length);

    return { totalPresent, totalAbsent, totalOD, avgPercentage };
  }, [reportData]);

  return (
    <div className="monthly-report-page">
      <div className="page-header">
        <h1>Monthly Attendance Report</h1>
        <p>View and download monthly attendance reports by department and section</p>
      </div>

      <div className="report-controls">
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
            <option value="">-- Select Department --</option>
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
            <option value="">-- Select Section --</option>
            {sections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="filter-group">
          <label>Month:</label>
          <input
            type="month"
            className="glass-input"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>

        <button
          className="glass-button primary"
          onClick={downloadCSV}
          disabled={!department || !section || reportData.length === 0}
        >
          📥 Download CSV
        </button>
      </div>

      {department && section && (
        <>
          <div className="report-stats">
            <div className="stat-card">
              <div className="stat-number">{stats.avgPercentage}%</div>
              <div className="stat-label">Avg Attendance</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.totalPresent}</div>
              <div className="stat-label">Total Present</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.totalAbsent}</div>
              <div className="stat-label">Total Absent</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.totalOD}</div>
              <div className="stat-label">Total OD</div>
            </div>
          </div>

          {reportData.length === 0 ? (
            <div className="empty-state">
              <p>No attendance records for {selectedMonth} in {department} - {section}</p>
            </div>
          ) : (
            <div className="report-table-container">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Roll Number</th>
                    <th>Name</th>
                    <th>Total Classes</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>OD</th>
                    <th>Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map(row => (
                    <tr key={row.id} className={row.percentage < 75 ? 'low-attendance' : ''}>
                      <td>{row.enrollmentNumber}</td>
                      <td className="name-cell">{row.name}</td>
                      <td className="center">{row.total}</td>
                      <td className="present center">{row.present}</td>
                      <td className="absent center">{row.absent}</td>
                      <td className="od center">{row.od}</td>
                      <td className="center">
                        <span className={`percentage-badge ${row.percentage >= 75 ? 'good' : 'low'}`}>
                          {row.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MonthlyReport;
