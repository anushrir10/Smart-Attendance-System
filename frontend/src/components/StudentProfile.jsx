import React, { useMemo } from 'react';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import './StudentProfile.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const StudentProfile = ({ student, records, onClose }) => {
  if (!student) return null;

  const studentRecords = useMemo(() => {
    return records
      .map(record => {
        const s = record.students.find(s => s.id === student.id);
        if (s) return { ...s, date: record.date, subject: record.subject };
        return null;
      })
      .filter(Boolean);
  }, [records, student]);

  const total = studentRecords.length;
  const present = studentRecords.filter(s => s.status === 'Present').length;
  const absent = studentRecords.filter(s => s.status === 'Absent').length;
  const od = studentRecords.filter(s => s.status === 'OD').length;
  const percentage = total ? Math.round((present / total) * 100) : 0;

  // Subject-wise attendance
  const subjectData = useMemo(() => {
    const map = {};
    studentRecords.forEach(s => {
      if (!map[s.subject]) {
        map[s.subject] = { present: 0, total: 0 };
      }
      map[s.subject].total++;
      if (s.status === 'Present') {
        map[s.subject].present++;
      }
    });
    return map;
  }, [studentRecords]);

  // Monthly attendance
  const monthlyAttendance = useMemo(() => {
    const map = {};
    studentRecords.forEach(s => {
      const m = s.date.slice(0, 7);
      if (!map[m]) map[m] = { present: 0, total: 0 };
      map[m].total++;
      if (s.status === 'Present') map[m].present++;
    });
    const labels = Object.keys(map).sort().map(m => {
      const d = new Date(m + '-01');
      return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    });
    const data = Object.keys(map).sort().map(m => (map[m].total ? Math.round((map[m].present / map[m].total) * 100) : 0));
    return { labels, data };
  }, [studentRecords]);

  // Charts
  const overallAttendanceChart = {
    labels: ['Present', 'Absent', 'OD'],
    datasets: [
      {
        data: [present, absent, od],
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
      }
    ]
  };

  const subjectWiseChart = {
    labels: Object.keys(subjectData),
    datasets: [
      {
        label: 'Attendance %',
        data: Object.values(subjectData).map(s => (s.total ? Math.round((s.present / s.total) * 100) : 0)),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2
      }
    ]
  };

  const monthlyTrendChart = {
    labels: monthlyAttendance.labels,
    datasets: [
      {
        label: 'Monthly Attendance %',
        data: monthlyAttendance.data,
        fill: true,
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        borderColor: 'rgb(99, 102, 241)',
        borderWidth: 2,
        pointBackgroundColor: 'rgb(99, 102, 241)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 12 },
          padding: 15
        }
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content profile-panel" onClick={e => e.stopPropagation()}>
        <button className="close-button" onClick={onClose}>&times;</button>
        
        <div className="profile-header">
          <h2>{student.name}</h2>
          <p className="profile-enroll">{student.enrollmentNumber}</p>
        </div>

        <div className="profile-stats">
          <div className="stat-box">
            <div className="stat-value">{percentage}%</div>
            <div className="stat-label">Overall Attendance</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{present}</div>
            <div className="stat-label">Present</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{absent}</div>
            <div className="stat-label">Absent</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{od}</div>
            <div className="stat-label">OD</div>
          </div>
        </div>

        <div className="profile-charts">
          <div className="chart-box">
            <h3>Overall Attendance Distribution</h3>
            <Doughnut data={overallAttendanceChart} options={chartOptions} />
          </div>

          {Object.keys(subjectData).length > 0 && (
            <div className="chart-box">
              <h3>Subject-wise Attendance</h3>
              <Bar data={subjectWiseChart} options={chartOptions} />
            </div>
          )}

          {monthlyAttendance.labels.length > 0 && (
            <div className="chart-box full-width">
              <h3>Attendance Trend</h3>
              <Line data={monthlyTrendChart} options={chartOptions} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
