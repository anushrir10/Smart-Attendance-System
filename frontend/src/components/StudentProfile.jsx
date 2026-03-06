import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import './StudentProfile.css';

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

  const subjectsAttended = Array.from(new Set(studentRecords.map(s => s.subject)));

  const monthlyAttendance = useMemo(() => {
    const map = {};
    studentRecords.forEach(s => {
      const m = s.date.slice(0, 7);
      if (!map[m]) map[m] = { present: 0, total: 0 };
      map[m].total++;
      if (s.status === 'Present') map[m].present++;
    });
    const labels = Object.keys(map).sort();
    const data = labels.map(m => (map[m].total ? Math.round((map[m].present / map[m].total) * 100) : 0));
    return { labels, data };
  }, [studentRecords]);

  const chartData = {
    labels: monthlyAttendance.labels,
    datasets: [
      {
        label: 'Monthly Attendance %',
        data: monthlyAttendance.data,
        fill: false,
        borderColor: '#2563EB',
        backgroundColor: '#3B82F6',
      },
    ],
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content profile-panel" onClick={e => e.stopPropagation()}>
        <button className="close-button" onClick={onClose}>&times;</button>
        <h2>{student.name}</h2>
        <p>Attendance: {percentage}% ({total} records)</p>
        <p>Subjects: {subjectsAttended.join(', ') || 'N/A'}</p>
        <div className="profile-chart">
          <Line data={chartData} />
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;