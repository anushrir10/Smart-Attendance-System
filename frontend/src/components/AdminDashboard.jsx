import React, { useMemo } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement, CategoryScale, LinearScale, BarElement,
  Tooltip, Legend
} from 'chart.js';
import './AdminDashboard.css';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const AdminDashboard = ({ records }) => {
  const statistics = useMemo(() => {
    if (!records || records.length === 0) {
      return {
        totalStudents: 0,
        totalClasses: 0,
        avgAttendance: 0,
        defaulterCount: 0,
        departmentStats: {},
        attendanceDistribution: { present: 0, absent: 0, od: 0 }
      };
    }

    const studentSet = new Set();
    let totalPresent = 0, totalAbsent = 0, totalOD = 0;
    const deptStats = {};
    const studentAttendance = {};

    records.forEach(record => {
      if (!record.students) return;
      record.students.forEach(student => {
        studentSet.add(student.id);
        if (!studentAttendance[student.id]) {
          studentAttendance[student.id] = { present: 0, total: 0 };
        }
        studentAttendance[student.id].total++;
        if (student.status === 'Present') {
          studentAttendance[student.id].present++;
          totalPresent++;
        } else if (student.status === 'Absent') {
          totalAbsent++;
        } else if (student.status === 'OD') {
          totalOD++;
        }
      });

      if (!deptStats[record.department]) {
        deptStats[record.department] = { count: 0 };
      }
      deptStats[record.department].count++;
    });

    const totalRecords = totalPresent + totalAbsent + totalOD;
    const avgAttendance = totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 100) : 0;
    
    const defaulters = Object.values(studentAttendance).filter(s => 
      s.total > 0 && (s.present / s.total) * 100 < 75
    ).length;

    return {
      totalStudents: studentSet.size,
      totalClasses: records.length,
      avgAttendance,
      defaulterCount: defaulters,
      departmentStats: deptStats,
      attendanceDistribution: { present: totalPresent, absent: totalAbsent, od: totalOD }
    };
  }, [records]);

  const attendanceChartData = {
    labels: ['Present', 'Absent', 'OD'],
    datasets: [{
      data: [
        statistics.attendanceDistribution.present,
        statistics.attendanceDistribution.absent,
        statistics.attendanceDistribution.od
      ],
      backgroundColor: [
        'rgba(34, 197, 94, 0.7)',
        'rgba(239, 68, 68, 0.7)',
        'rgba(168, 85, 247, 0.7)'
      ],
      borderColor: [
        'rgb(34, 197, 94)',
        'rgb(239, 68, 68)',
        'rgb(168, 85, 247)'
      ],
      borderWidth: 2
    }]
  };

  const departmentChartData = {
    labels: Object.keys(statistics.departmentStats),
    datasets: [{
      label: 'Classes Conducted',
      data: Object.values(statistics.departmentStats).map(d => d.count),
      backgroundColor: 'rgba(59, 130, 246, 0.6)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 2
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { size: 12 }, padding: 15 }
      }
    }
  };

  return (
    <div className="admin-dashboard-page">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>System-wide attendance statistics and analytics</p>
      </div>

      <div className="admin-stats-grid">
        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-number">{statistics.totalStudents}</div>
            <div className="stat-label">Total Students</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-number">{statistics.totalClasses}</div>
            <div className="stat-label">Classes Conducted</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-number">{statistics.avgAttendance}%</div>
            <div className="stat-label">Average Attendance</div>
          </div>
        </div>

        <div className="stat-card alert">
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-number">{statistics.defaulterCount}</div>
            <div className="stat-label">Defaulters (&lt; 75%)</div>
          </div>
        </div>
      </div>

      <div className="admin-charts-grid">
        <div className="chart-box">
          <h3>Attendance Distribution</h3>
          <Pie data={attendanceChartData} options={chartOptions} />
        </div>

        <div className="chart-box">
          <h3>Department-wise Classes</h3>
          <Bar data={departmentChartData} options={chartOptions} />
        </div>
      </div>

      <div className="admin-summary">
        <h3>System Summary</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <span className="summary-label">Overall Attendance Rate:</span>
            <span className="summary-value">{statistics.avgAttendance}%</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total Records:</span>
            <span className="summary-value">
              {statistics.attendanceDistribution.present + statistics.attendanceDistribution.absent + statistics.attendanceDistribution.od}
            </span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Departments:</span>
            <span className="summary-value">{Object.keys(statistics.departmentStats).length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Risk Students:</span>
            <span className="summary-value">{statistics.defaulterCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
