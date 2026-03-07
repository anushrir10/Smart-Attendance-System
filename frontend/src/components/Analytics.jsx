import React, { useState, useMemo } from 'react';
import ClassAttendanceChart from './Charts/ClassAttendanceChart';
import SubjectAttendanceChart from './Charts/SubjectAttendanceChart';
import MonthlyTrendChart from './Charts/MonthlyTrendChart';
import TopStudents from './Charts/TopStudents';
import StudentMetrics from './Charts/StudentMetrics';
import Filters from './Filters';
import studentsData from '../data/students';
import { subjects as allSubjects } from '../data/academicData';
import './Analytics.css';

const Analytics = ({ records }) => {
  const [department, setDepartment] = useState('');
  const [section, setSection] = useState('');
  const [subject, setSubject] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const departments = useMemo(() => {
    return Array.from(new Set(studentsData.map(s => s.department))).sort();
  }, []);

  const sections = useMemo(() => {
    if (!department) return [];
    return Array.from(new Set(studentsData
      .filter(s => s.department === department)
      .map(s => s.section))).sort();
  }, [department]);

  const subjects = useMemo(() => allSubjects[department] || [], [department]);

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    const filteredRecords = records.filter(r =>
      (!department || r.department === department) &&
      (!section || r.section === section)
    );

    if (filteredRecords.length === 0) {
      return {
        totalStudents: 0,
        avgAttendance: '0.0',
        lowAttendanceCount: 0,
        subjectsCount: 0
      };
    }

    // Get unique students
    const uniqueStudents = new Set();
    const studentAttendance = {};

    filteredRecords.forEach(record => {
      new Set(record.students.map(s => s.id)).forEach(id => uniqueStudents.add(id));

      record.students.forEach(student => {
        if (!studentAttendance[student.id]) {
          studentAttendance[student.id] = { attended: 0, total: 0 };
        }
        studentAttendance[student.id].total++;
        if (student.status === 'Present') {
          studentAttendance[student.id].attended++;
        }
      });
    });

    // Calculate metrics
    const totalStudents = uniqueStudents.size;
    const attendancePercentages = Object.values(studentAttendance).map(s =>
      s.total === 0 ? 0 : (s.attended / s.total) * 100
    );
    const avgAttendance = attendancePercentages.length > 0
      ? (attendancePercentages.reduce((a, b) => a + b, 0) / attendancePercentages.length).toFixed(1)
      : '0.0';
    const lowAttendanceCount = attendancePercentages.filter(p => p < 75).length;
    const subjectsCount = new Set(filteredRecords.map(r => r.subject)).size;

    return {
      totalStudents,
      avgAttendance,
      lowAttendanceCount,
      subjectsCount
    };
  }, [records, department, section]);

  return (
    <div className="analytics-page">
      {/* Page Header */}
      <div className="page-header">
        <h1>📊 Analytics Dashboard</h1>
        <p>Comprehensive attendance analytics and student performance metrics</p>
      </div>

      {/* Filters */}
      <Filters
        departments={departments}
        sections={sections}
        subjects={subjects}
        selectedDept={department}
        selectedSection={section}
        selectedSubject={subject}
        onDeptChange={setDepartment}
        onSectionChange={setSection}
        onSubjectChange={setSubject}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* Summary Cards */}
      <div className="summary-cards-grid">
        <div className="glass-card summary-card">
          <div className="summary-icon">👥</div>
          <div className="summary-content">
            <div className="summary-label">Total Students</div>
            <div className="summary-value">{summaryStats.totalStudents}</div>
          </div>
        </div>

        <div className="glass-card summary-card">
          <div className="summary-icon">📈</div>
          <div className="summary-content">
            <div className="summary-label">Avg Attendance</div>
            <div className="summary-value">{summaryStats.avgAttendance}%</div>
          </div>
        </div>

        <div className="glass-card summary-card">
          <div className="summary-icon">⚠️</div>
          <div className="summary-content">
            <div className="summary-label">Below 75%</div>
            <div className="summary-value" style={{ color: '#ef4444' }}>
              {summaryStats.lowAttendanceCount}
            </div>
          </div>
        </div>

        <div className="glass-card summary-card">
          <div className="summary-icon">📚</div>
          <div className="summary-content">
            <div className="summary-label">Subjects</div>
            <div className="summary-value">{summaryStats.subjectsCount}</div>
          </div>
        </div>
      </div>

      {/* Charts Grid Row 1 */}
      <div className="analytics-grid">
        <ClassAttendanceChart
          records={records}
          selectedDept={department}
          selectedSection={section}
          selectedSubject={subject}
        />
        <SubjectAttendanceChart
          records={records}
          selectedDept={department}
          selectedSection={section}
        />
      </div>

      {/* Charts Grid Row 2 */}
      <div className="analytics-grid">
        <MonthlyTrendChart
          records={records}
          selectedDept={department}
          selectedSection={section}
          selectedSubject={subject}
        />
        <TopStudents
          records={records}
          selectedDept={department}
          selectedSection={section}
        />
      </div>

      {/* Student Metrics */}
      <StudentMetrics
        records={records}
        selectedDept={department}
        selectedSection={section}
      />
    </div>
  );
};

export default Analytics;
