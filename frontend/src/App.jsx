import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DashboardCards from './components/DashboardCards';
import Attendance from './components/Attendance';
import Analytics from './components/Analytics';
import Calendar from './components/Calendar';
import Records from './components/Records';
import StudentProfile from './components/StudentProfile';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchAttendanceRecords();
    const interval = setInterval(fetchAttendanceRecords, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAttendanceRecords = async () => {
    try {
      setError(null);
      const response = await fetch('http://localhost:5000/attendance');
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = await response.json();
      setAttendanceRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching attendance records:', err);
      setError('Failed to load attendance records. Please check if the backend is running.');
      setAttendanceRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentClick = (student) => {
    setSelectedStudent(student);
  };

  const commonProps = { records: attendanceRecords, onStudentClick: handleStudentClick };

  const renderPage = () => {
    switch (currentPage) {
      case 'attendance':
        return <Attendance onSave={fetchAttendanceRecords} {...commonProps} />;
      case 'analytics':
        return <Analytics {...commonProps} />;
      case 'calendar':
        return <Calendar records={attendanceRecords} />;
      case 'records':
        return <Records records={attendanceRecords} onUpdate={fetchAttendanceRecords} {...commonProps} />;
      default:
        return <DashboardCards records={attendanceRecords} />;
    }
  };

  return (
    <div className="app">
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <div className="main-content">
        {error && <div className="error-banner">{error}</div>}
        {loading && currentPage === 'dashboard' ? (
          <div className="loading-spinner">
            <p>Loading attendance data...</p>
          </div>
        ) : (
          renderPage()
        )}
      </div>
      {selectedStudent && (
        <StudentProfile
          student={selectedStudent}
          records={attendanceRecords}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}

export default App;