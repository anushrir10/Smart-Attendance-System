import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import './Analytics.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement
);

const Analytics = ({ records, onStudentClick }) => {
  const stats = useMemo(() => {
    const allStudents = {};
    const subjectStats = {};
    const classStats = {};

    records.forEach(record => {
      record.students.forEach(student => {
        allStudents[student.id] = allStudents[student.id] || { ...student, total: 0, present: 0, absent: 0, od: 0 };
        allStudents[student.id].total++;
        if (student.status === 'Present') allStudents[student.id].present++;
        if (student.status === 'Absent') allStudents[student.id].absent++;
        if (student.status === 'OD') allStudents[student.id].od++;
      });

      if (!subjectStats[record.subject]) {
        subjectStats[record.subject] = { total: 0, present: 0, absent: 0, od: 0 };
      }
      record.students.forEach(student => {
        subjectStats[record.subject].total++;
        if (student.status === 'Present') subjectStats[record.subject].present++;
        if (student.status === 'Absent') subjectStats[record.subject].absent++;
        if (student.status === 'OD') subjectStats[record.subject].od++;
      });

      const key = `${record.class || 'Unknown'}`;
      if (!classStats[key]) {
        classStats[key] = { total: 0, present: 0, absent: 0, od: 0 };
      }
      record.students.forEach(student => {
        classStats[key].total++;
        if (student.status === 'Present') classStats[key].present++;
        if (student.status === 'Absent') classStats[key].absent++;
        if (student.status === 'OD') classStats[key].od++;
      });
    });

    const atRisk = Object.values(allStudents).filter(s => s.total && (s.present / s.total) < 0.75);
    const perfect = Object.values(allStudents).filter(s => s.total && (s.present / s.total) === 1);

    return { allStudents, subjectStats, classStats, atRisk, perfect };
  }, [records]);

  const topStudents = useMemo(() => {
    return Object.values(stats.allStudents)
      .filter(s => s.total > 0)
      .sort((a, b) => (b.present / b.total) - (a.present / a.total))
      .slice(0, 5);
  }, [stats.allStudents]);

  // chart data calculations
  const subjectChartData = useMemo(() => {
    const labels = Object.keys(stats.subjectStats);
    const data = labels.map(sub =>
      Math.round((stats.subjectStats[sub].present / stats.subjectStats[sub].total) * 100)
    );
    return {
      labels,
      datasets: [
        {
          label: 'Attendance %',
          data,
          backgroundColor: labels.map(() => 'rgba(37, 99, 235, 0.6)'),
          borderColor: 'rgba(37, 99, 235, 1)',
          borderWidth: 1,
        },
      ],
    };
  }, [stats.subjectStats]);

  const classDistData = useMemo(() => {
    const present = Object.values(stats.classStats).reduce((a, c) => a + c.present, 0);
    const absent = Object.values(stats.classStats).reduce((a, c) => a + c.absent, 0);
    const od = Object.values(stats.classStats).reduce((a, c) => a + c.od, 0);
    return {
      labels: ['Present', 'Absent', 'OD'],
      datasets: [
        {
          data: [present, absent, od],
          backgroundColor: ['#16A34A', '#DC2626', '#D97706'],
        },
      ],
    };
  }, [stats.classStats]);

  const rankingChartData = useMemo(() => {
    const labels = topStudents.map(s => s.name);
    const data = topStudents.map(s => Math.round((s.present / s.total) * 100));
    return {
      labels,
      datasets: [
        {
          label: 'Attendance %',
          data,
          backgroundColor: 'rgba(59, 130, 246, 0.6)',
          borderColor: 'rgba(37, 99, 235, 1)',
          borderWidth: 1,
        },
      ],
    };
  }, [topStudents]);

  const monthlyAttendance = useMemo(() => {
    const map = {};
    records.forEach(r => {
      const m = r.date.slice(0, 7);
      if (!map[m]) map[m] = { present: 0, total: 0 };
      map[m].total += r.students.length;
      map[m].present += r.students.filter(s => s.status === 'Present').length;
    });
    const labels = Object.keys(map).sort();
    const data = labels.map(m =>
      Math.round((map[m].present / map[m].total) * 100)
    );
    return { labels, data };
  }, [records]);

  const monthlyChartData = {
    labels: monthlyAttendance.labels,
    datasets: [
      {
        label: 'Attendance %',
        data: monthlyAttendance.data,
        fill: false,
        borderColor: '#2563EB',
        backgroundColor: '#3B82F6',
      },
    ],
  };

  // insight arrays
  const atRisk = stats.atRisk;
  const perfect = stats.perfect;
  const lowestSubjects = Object.entries(stats.subjectStats)
    .map(([sub, stat]) => ({ subject: sub, percentage: Math.round((stat.present / stat.total) * 100) }))
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 5);

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
  };

  return (
    <div className="analytics-page">
      <h1 className="page-title">Analytics & Insights</h1>

      {/* Insights Cards */}
      <div className="insights-grid">
        <div className="insight-card at-risk">
          <h3>⚠️ At Risk ({atRisk.length})</h3>
          <p className="insight-subtitle">Students below 75% attendance</p>
          <ul className="student-list">
            {atRisk.slice(0, 5).map(student => (
              <li key={student.id} onClick={() => onStudentClick && onStudentClick(student)} className="clickable-name">
                {student.name} - {Math.round((student.present / student.total) * 100)}%
              </li>
            ))}
          </ul>
        </div>

        <div className="insight-card perfect">
          <h3>⭐ Perfect Attendance ({perfect.length})</h3>
          <p className="insight-subtitle">Students with 100% attendance</p>
          <ul className="student-list">
            {perfect.slice(0, 5).map(student => (
              <li key={student.id} onClick={() => onStudentClick && onStudentClick(student)} className="clickable-name">
                {student.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="insight-card lowest">
          <h3>📊 Subject Attendance</h3>
          <p className="insight-subtitle">Attendance by subject</p>
          <ul className="subject-list">
            {lowestSubjects.map(({ subject, percentage }) => (
              <li key={subject}>
                {subject} - {percentage}%
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Subject Attendance</h3>
          <Bar data={subjectChartData} options={chartOptions} />
        </div>
        <div className="chart-card">
          <h3>Class Distribution</h3>
          <Doughnut data={classDistData} options={chartOptions} />
        </div>
        <div className="chart-card">
          <h3>Top Students</h3>
          <Bar data={rankingChartData} options={{ ...chartOptions, indexAxis: 'y' }} />
        </div>
        <div className="chart-card">
          <h3>Monthly Trend</h3>
          <Line data={monthlyChartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;