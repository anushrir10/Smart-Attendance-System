import React from 'react';
import './DashboardCards.css';

const DashboardCards = ({ records }) => {
  // Calculate statistics from records
  const totalStudents = new Set(
    records.flatMap(record => record.students.map(s => s.id))
  ).size;

  const today = new Date().toISOString().split('T')[0];
  const todayRecords = records.filter(record => record.date === today);

  const presentToday = todayRecords.reduce((acc, record) => {
    return acc + record.students.filter(s => s.status === 'Present').length;
  }, 0);

  const absentToday = todayRecords.reduce((acc, record) => {
    return acc + record.students.filter(s => s.status === 'Absent').length;
  }, 0);

  const odToday = todayRecords.reduce((acc, record) => {
    return acc + record.students.filter(s => s.status === 'OD').length;
  }, 0);

  const stats = [
    {
      title: 'Total Students',
      value: totalStudents,
      icon: '👥',
      color: 'primary'
    },
    {
      title: 'Present Today',
      value: presentToday,
      icon: '✅',
      color: 'success'
    },
    {
      title: 'Absent Today',
      value: absentToday,
      icon: '❌',
      color: 'danger'
    },
    {
      title: 'On Duty Today',
      value: odToday,
      icon: '📝',
      color: 'warning'
    }
  ];

  return (
    <div className="dashboard-cards">
      <h2 className="dashboard-title">Dashboard Overview</h2>
      <div className="cards-grid">
        {stats.map((stat, index) => (
          <div key={index} className={`stat-card ${stat.color}`}>
            <div className="stat-icon">
              {stat.icon}
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{stat.value}</h3>
              <p className="stat-title">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardCards;
