import React, { useState, useMemo } from 'react';
import './HeatmapCalendar.css';

const HeatmapCalendar = ({ records }) => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedClass, setSelectedClass] = useState('');

  const classes = useMemo(() => {
    const classSet = new Set();
    records.forEach(record => {
      if (record.class) classSet.add(record.class);
    });
    return Array.from(classSet).sort();
  }, [records]);

  const calendarData = useMemo(() => {
    const data = {};

    records.forEach(record => {
      const date = new Date(record.date);
      const year = date.getFullYear();
      const month = date.getMonth();
      const day = date.getDate();

      if (year === selectedYear && (!selectedClass || record.class === selectedClass)) {
        const key = `${year}-${month}-${day}`;
        if (!data[key]) {
          data[key] = { date, total: 0, present: 0, absent: 0, od: 0 };
        }

        record.students.forEach(student => {
          data[key].total++;
          if (student.status === 'Present') data[key].present++;
          else if (student.status === 'Absent') data[key].absent++;
          else if (student.status === 'OD') data[key].od++;
        });
      }
    });

    return data;
  }, [records, selectedYear, selectedClass]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const getAttendanceColor = (data) => {
    if (!data) return '#f3f4f6'; // No data

    const percentage = data.total > 0 ? (data.present / data.total) * 100 : 0;

    if (percentage >= 90) return '#16A34A'; // Excellent
    if (percentage >= 75) return '#65A30D'; // Good
    if (percentage >= 60) return '#D97706'; // Average
    if (percentage >= 40) return '#DC2626'; // Poor
    return '#7F1D1D'; // Very poor
  };

  const getTooltipContent = (data) => {
    if (!data) return 'No attendance data';

    const percentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;
    return `${data.date.toDateString()}\nPresent: ${data.present}\nAbsent: ${data.absent}\nOD: ${data.od}\nTotal: ${data.total}\nAttendance: ${percentage}%`;
  };

  return (
    <div className="heatmap-calendar">
      <div className="page-header">
        <h1>Attendance Heatmap Calendar</h1>
        <p>Visual representation of daily attendance patterns</p>
      </div>

      <div className="calendar-controls">
        <div className="control-group">
          <label>Year</label>
          <select
            className="glass-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          >
            <option value={2023}>2023</option>
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
          </select>
        </div>

        <div className="control-group">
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
      </div>

      <div className="legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#f3f4f6' }}></div>
          <span>No Data</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#7F1D1D' }}></div>
          <span>&lt; 40%</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#DC2626' }}></div>
          <span>40-59%</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#D97706' }}></div>
          <span>60-74%</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#65A30D' }}></div>
          <span>75-89%</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#16A34A' }}></div>
          <span>≥ 90%</span>
        </div>
      </div>

      <div className="calendar-grid">
        {months.map((month, monthIndex) => (
          <div key={month} className="month-calendar">
            <h3 className="month-title">{month} {selectedYear}</h3>
            <div className="month-grid">
              {/* Day labels */}
              <div className="day-labels">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="day-label">{day}</div>
                ))}
              </div>

              {/* Calendar days */}
              <div className="days-grid">
                {/* Empty cells for days before the first day of the month */}
                {Array.from({ length: getFirstDayOfMonth(selectedYear, monthIndex) }, (_, i) => (
                  <div key={`empty-${i}`} className="day-cell empty"></div>
                ))}

                {/* Day cells */}
                {Array.from({ length: getDaysInMonth(selectedYear, monthIndex) }, (_, day) => {
                  const date = new Date(selectedYear, monthIndex, day + 1);
                  const key = `${selectedYear}-${monthIndex}-${day + 1}`;
                  const data = calendarData[key];

                  return (
                    <div
                      key={day + 1}
                      className="day-cell"
                      style={{ backgroundColor: getAttendanceColor(data) }}
                      title={getTooltipContent(data)}
                    >
                      <span className="day-number">{day + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HeatmapCalendar;
