import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const MonthlyTrendChart = ({ records, selectedDept, selectedSection, selectedSubject }) => {
  const chartData = useMemo(() => {
    if (!selectedDept || !selectedSection || !selectedSubject) {
      return null;
    }

    // Filter records for selected criteria
    const filteredRecords = records
      .filter(r =>
        r.department === selectedDept &&
        r.section === selectedSection &&
        r.subject === selectedSubject
      )
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (filteredRecords.length === 0) {
      return null;
    }

    // Calculate daily attendance percentage
    const dailyData = {};

    filteredRecords.forEach(record => {
      const date = record.date;
      if (!dailyData[date]) {
        dailyData[date] = { present: 0, total: 0 };
      }

      record.students.forEach(student => {
        dailyData[date].total++;
        if (student.status === 'Present') {
          dailyData[date].present++;
        }
      });
    });

    const dates = Object.keys(dailyData).sort();
    const percentages = dates.map(date => {
      const { present, total } = dailyData[date];
      return total === 0 ? 0 : ((present / total) * 100).toFixed(1);
    });

    // Format dates for display
    const formattedDates = dates.map(date => {
      const d = new Date(date);
      return `${d.getDate()}/${d.getMonth() + 1}`;
    });

    return {
      labels: formattedDates,
      datasets: [
        {
          label: 'Attendance Trend (%)',
          data: percentages,
          borderColor: 'rgb(99, 102, 241)',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: 'rgb(99, 102, 241)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: 'rgb(99, 102, 241)',
          borderWidth: 3,
          hoverBorderColor: 'rgb(99, 102, 241)'
        }
      ]
    };
  }, [records, selectedDept, selectedSection, selectedSubject]);

  if (!chartData) {
    return (
      <div className="glass-card chart-container">
        <h3>Monthly Attendance Trend</h3>
        <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          Select department, section and subject to view trends
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card chart-container">
      <h3>Monthly Attendance Trend</h3>
      <Line
        data={chartData}
        options={{
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              labels: {
                font: { size: 12, weight: '600' },
                padding: 15,
                color: '#333'
              }
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              padding: 12,
              titleFont: { size: 13 },
              bodyFont: { size: 12 },
              borderColor: 'rgba(255, 255, 255, 0.3)',
              borderWidth: 1,
              callbacks: {
                label: function(context) {
                  return `Attendance: ${context.parsed.y}%`;
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                font: { size: 11 },
                color: '#666',
                callback: function(value) {
                  return value + '%';
                }
              },
              grid: {
                color: 'rgba(0, 0, 0, 0.05)',
                drawBorder: false
              }
            },
            x: {
              ticks: {
                font: { size: 11 },
                color: '#666'
              },
              grid: {
                display: false,
                drawBorder: false
              }
            }
          },
          animation: {
            duration: 800,
            easing: 'easeInOutQuart'
          }
        }}
      />
    </div>
  );
};

export default MonthlyTrendChart;
