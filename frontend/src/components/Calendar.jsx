import React, { useState, useMemo } from 'react';
import './Calendar.css';

const Calendar = ({ records }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [modalData, setModalData] = useState(null);

  const pad = (num) => String(num).padStart(2, '0');

  const monthData = useMemo(() => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const dayAttendance = {};
    records
      .filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.getFullYear() === year && recordDate.getMonth() === month;
      })
      .forEach(record => {
        const date = new Date(record.date).getDate();
        const present = record.students.filter(s => s.status === 'Present').length;
        const total = record.students.length;
        dayAttendance[date] = dayAttendance[date] || { present: 0, total: 0 };
        dayAttendance[date].present += present;
        dayAttendance[date].total += total;
      });

    return { daysInMonth, startingDayOfWeek, dayAttendance, year, month };
  }, [selectedMonth, records]);

  const getIntensity = (date) => {
    const day = monthData.dayAttendance[date];
    if (!day) return 0;
    return (day.present / day.total) * 100;
  };

  const getDayColor = (intensity) => {
    if (intensity >= 90) return '#1E3A8A';
    if (intensity >= 75) return '#3B82F6';
    if (intensity >= 50) return '#93C5FD';
    return '#E0E7FF';
  };

  const days = [];
  for (let i = 0; i < monthData.startingDayOfWeek; i++) {
    days.push(null);
  }
  for (let i = 1; i <= monthData.daysInMonth; i++) {
    days.push(i);
  }

  const monthName = selectedMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  const handleDayClick = (day) => {
    if (!day) return;
    const month = monthData.month + 1;
    const dateStr = `${monthData.year}-${pad(month)}-${pad(day)}`;
    const dayRecords = records.filter(r => r.date === dateStr);
    const subjectSummary = {};
    dayRecords.forEach(r => {
      if (!subjectSummary[r.subject]) subjectSummary[r.subject] = { present: 0, absent: 0, od: 0 };
      r.students.forEach(s => {
        if (s.status === 'Present') subjectSummary[r.subject].present++;
        if (s.status === 'Absent') subjectSummary[r.subject].absent++;
        if (s.status === 'OD') subjectSummary[r.subject].od++;
      });
    });
    setModalData({ date: dateStr, subjects: subjectSummary });
  };

  return (
    <div className="calendar-page">
      <h1 className="page-title">Attendance Calendar</h1>

      <div className="calendar-header">
        <button
          className="nav-button"
          onClick={() => setSelectedMonth(new Date(monthData.year, monthData.month - 1))}
        >
          ← Previous
        </button>
        <h2>{monthName}</h2>
        <button
          className="nav-button"
          onClick={() => setSelectedMonth(new Date(monthData.year, monthData.month + 1))}
        >
          Next →
        </button>
      </div>

      <div className="calendar-container">
        <div className="calendar-legend">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#1E3A8A' }}></div>
            <span>90-100%</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#3B82F6' }}></div>
            <span>75-89%</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#93C5FD' }}></div>
            <span>50-74%</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#E0E7FF' }}></div>
            <span>&lt;50%</span>
          </div>
        </div>

        <div className="calendar-grid">
          <div className="weekday-header">Sun</div>
          <div className="weekday-header">Mon</div>
          <div className="weekday-header">Tue</div>
          <div className="weekday-header">Wed</div>
          <div className="weekday-header">Thu</div>
          <div className="weekday-header">Fri</div>
          <div className="weekday-header">Sat</div>

          {days.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="calendar-day empty"></div>;
            }

            const intensity = getIntensity(day);
            const dayData = monthData.dayAttendance[day];

            return (
              <div
                key={day}
                className="calendar-day"
                style={{ backgroundColor: getDayColor(intensity) }}
                title={dayData ? `${dayData.present}/${dayData.total} Present (${Math.round(intensity)}%)` : 'No data'}
                onClick={() => handleDayClick(day)}
              >
                <div className="day-number">{day}</div>
                {dayData && <div className="day-percentage">{Math.round(intensity)}%</div>}
              </div>
            );
          })}
        </div>
      </div>

      {modalData && (
        <div className="modal-overlay" onClick={() => setModalData(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-button" onClick={() => setModalData(null)}>&times;</button>
            <h3>{modalData.date}</h3>
            {Object.keys(modalData.subjects).length === 0 ? (
              <p>No attendance records for this date.</p>
            ) : (
              <table className="modal-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>OD</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(modalData.subjects).map(([sub, counts]) => (
                    <tr key={sub}>
                      <td>{sub}</td>
                      <td>{counts.present}</td>
                      <td>{counts.absent}</td>
                      <td>{counts.od}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;