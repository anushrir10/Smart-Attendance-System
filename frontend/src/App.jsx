import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DashboardCards from './components/DashboardCards';
import Attendance from './components/Attendance';
import Analytics from './components/Analytics';
import Records from './components/Records';
import MonthlyView from './components/MonthlyView';
import HeatmapCalendar from './components/HeatmapCalendar';
import PDFReport from './components/PDFReport';
import StudentProfile from './components/StudentProfile';
import MonthlyReport from './components/MonthlyReport';
import AttendanceAlerts from './components/AttendanceAlerts';
import Leaderboard from './components/Leaderboard';
import AdminDashboard from './components/AdminDashboard';
import QRScannerPage from './components/QRScannerPage';
import ParentAlerts from './components/ParentAlerts';
import ScanPage from './components/ScanPage';
import './App.css';

function AppContent() {
  // Determine if the URL is /scan to show ScanPage instead of dashboard
  const isScanRoute = window.location.pathname === '/scan';
  
  // Temporarily bypass authentication for debugging
  const [currentPage, setCurrentPage] = useState(isScanRoute ? 'scan' : 'attendance');
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [parentAlerts, setParentAlerts] = useState([]);

  useEffect(() => {
    fetchAttendanceRecords();
    fetchParentAlerts();
    const interval = setInterval(() => {
      fetchAttendanceRecords();
      fetchParentAlerts();
    }, 30000);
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
      setLoadingRecords(false);
    }
  };

  const fetchParentAlerts = async () => {
    try {
      const response = await fetch('http://localhost:5000/alerts');
      if (response.ok) {
        const data = await response.json();
        setParentAlerts(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error fetching parent alerts:', err);
    }
  };

  const handleStudentClick = (student) => {
    setSelectedStudent(student);
  };

  const commonProps = { records: attendanceRecords, onStudentClick: handleStudentClick };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <DashboardCards records={attendanceRecords} />;
      case 'attendance':
        return <Attendance onSave={fetchAttendanceRecords} {...commonProps} />;
      case 'analytics':
        return <Analytics {...commonProps} />;
      case 'dashboard':
        return <DashboardCards records={attendanceRecords} />;
      case 'monthly-view':
        return <MonthlyView records={attendanceRecords} />;
      case 'heatmap-calendar':
        return <HeatmapCalendar records={attendanceRecords} />;
      case 'reports':
        return <PDFReport records={attendanceRecords} />;
      case 'monthly-report':
        return <MonthlyReport records={attendanceRecords} />;
      case 'alerts':
        return <AttendanceAlerts records={attendanceRecords} />;
      case 'leaderboard':
        return <Leaderboard records={attendanceRecords} />;
      case 'admin':
        return <AdminDashboard records={attendanceRecords} />;
      case 'qr-scanner':
        return <QRScannerPage />;
      case 'parent-alerts':
        return <ParentAlerts alerts={parentAlerts} />;
      case 'scan':
        return <ScanPage />;
      default:
        return <Attendance onSave={fetchAttendanceRecords} {...commonProps} />;
    }
  };

  return (
    <div className="app" data-theme={darkMode ? 'dark' : 'light'}>
      {currentPage !== 'scan' && (
        <Navbar 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          parentAlerts={parentAlerts}
        />
      )}
      <div className="main-content">
        {error && <div className="error-banner">{error}</div>}
        {loadingRecords && currentPage === 'dashboard' ? (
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

function App() {
  return <AppContent />;
}

export default App;
