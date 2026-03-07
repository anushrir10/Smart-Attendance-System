import React, { useMemo } from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const ClassAttendanceChart = ({ records, selectedDept, selectedSection, selectedSubject }) => {
  const chartData = useMemo(() => {
    if (!selectedDept || !selectedSection || !selectedSubject) {
      return null;
    }

    // Filter records matching selected filters
    const filteredRecords = records.filter(r =>
      r.department === selectedDept &&
      r.section === selectedSection &&
      r.subject === selectedSubject
    );

    if (filteredRecords.length === 0) {
      return null;
    }

    // Aggregate attendance across all records
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalOD = 0;

    filteredRecords.forEach(record => {
      record.students.forEach(student => {
        if (student.status === 'Present') totalPresent++;
        else if (student.status === 'Absent') totalAbsent++;
        else if (student.status === 'OD') totalOD++;
      });
    });

    return {
      labels: ['Present', 'Absent', 'OD'],
      datasets: [
        {
          label: 'Attendance Distribution',
          data: [totalPresent, totalAbsent, totalOD],
          backgroundColor: [
            'rgba(34, 197, 94, 0.7)',   // green for Present
            'rgba(239, 68, 68, 0.7)',   // red for Absent
            'rgba(168, 85, 247, 0.7)'   // purple for OD
          ],
          borderColor: [
            'rgb(34, 197, 94)',
            'rgb(239, 68, 68)',
            'rgb(168, 85, 247)'
          ],
          borderWidth: 2,
          hoverOffset: 8
        }
      ]
    };
  }, [records, selectedDept, selectedSection, selectedSubject]);

  if (!chartData) {
    return (
      <div className="glass-card chart-container">
        <h3>Overall Class Attendance</h3>
        <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          Select department, section and subject to view attendance
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card chart-container">
      <h3>Overall Class Attendance</h3>
      <Pie
        data={chartData}
        options={{
          responsive: true,
          maintainAspectRatio: true,
          plugins: {
            legend: {
              position: 'bottom',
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
              displayColors: true,
              callbacks: {
                label: function(context) {
                  const total = context.dataset.data.reduce((a, b) => a + b, 0);
                  const percentage = ((context.parsed / total) * 100).toFixed(1);
                  return `${context.label}: ${context.parsed} (${percentage}%)`;
                }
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

export default ClassAttendanceChart;
