import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const SubjectAttendanceChart = ({ records, selectedDept, selectedSection }) => {
  const chartData = useMemo(() => {
    if (!selectedDept || !selectedSection) {
      return null;
    }

    // Get all unique subjects for the selected dept and section
    const subjectData = {};

    records
      .filter(r => r.department === selectedDept && r.section === selectedSection)
      .forEach(record => {
        if (!subjectData[record.subject]) {
          subjectData[record.subject] = {
            present: 0,
            total: 0
          };
        }

        record.students.forEach(student => {
          subjectData[record.subject].total++;
          if (student.status === 'Present') {
            subjectData[record.subject].present++;
          }
        });
      });

    if (Object.keys(subjectData).length === 0) {
      return null;
    }

    // Calculate percentages
    const subjects = Object.keys(subjectData).sort();
    const percentages = subjects.map(subject => {
      const { present, total } = subjectData[subject];
      return total === 0 ? 0 : ((present / total) * 100).toFixed(1);
    });

    return {
      labels: subjects,
      datasets: [
        {
          label: 'Attendance Percentage (%)',
          data: percentages,
          backgroundColor: 'rgba(59, 130, 246, 0.6)',
          borderColor: 'rgb(59, 130, 246)',
          borderWidth: 2,
          borderRadius: 8,
          hoverBackgroundColor: 'rgba(59, 130, 246, 0.8)',
          hoverBorderColor: 'rgb(59, 130, 246)'
        }
      ]
    };
  }, [records, selectedDept, selectedSection]);

  if (!chartData) {
    return (
      <div className="glass-card chart-container">
        <h3>Subject-wise Attendance</h3>
        <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          Select department and section to view subject attendance
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card chart-container">
      <h3>Subject-wise Attendance</h3>
      <Bar
        data={chartData}
        options={{
          indexAxis: 'x',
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

export default SubjectAttendanceChart;
