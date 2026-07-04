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
import { Routes, Route, useLocation } from 'react-router-dom';


function AppContent() {
  const location = useLocation();
  const isScanRoute = location.pathname === '/scan';
  const [currentPage, setCurrentPage] = useState('attendance');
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

    // Background Geolocation Pre-Fetching
    let geoWatchId = null;
    if (navigator.geolocation) {
      geoWatchId = navigator.geolocation.watchPosition(
        (position) => {
          window.cachedLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: Date.now()
          };
        },
        (error) => {
          console.error("Background Location error:", error);
        },
        { enableHighAccuracy: false, maximumAge: 60000, timeout: 3000 }
      );
    }

    return () => {
      clearInterval(interval);
      if (geoWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(geoWatchId);
      }
    };
  }, []);

  const fetchAttendanceRecords = async () => {
    try {
      setError(null);
      const response = await fetch(`http://${window.location.hostname}:5000/attendance`);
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
      const response = await fetch(`http://${window.location.hostname}:5000/alerts`);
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

  const safeRecords = attendanceRecords.filter(r => r && r.students && Array.isArray(r.students));
  const commonProps = { records: safeRecords, onStudentClick: handleStudentClick };

  return (
    <div className="app" data-theme={darkMode ? 'dark' : 'light'}>
      {!isScanRoute && (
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
        
        <Routes>
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/" element={
            loadingRecords && currentPage === 'dashboard' ? (
              <div className="loading-spinner">
                <p>Loading attendance data...</p>
              </div>
            ) : (
              (() => {
                switch (currentPage) {
                  case 'home': return <DashboardCards records={safeRecords} />;
                  case 'attendance': return <Attendance onSave={fetchAttendanceRecords} {...commonProps} />;
                  case 'analytics': return <Analytics {...commonProps} />;
                  case 'dashboard': return <DashboardCards records={safeRecords} />;
                  case 'records': return <Records records={safeRecords} onUpdate={fetchAttendanceRecords} onStudentClick={handleStudentClick} />;
                  case 'monthly-view': return <MonthlyView records={safeRecords} />;
                  case 'heatmap-calendar': return <HeatmapCalendar records={safeRecords} />;
                  case 'reports': return <PDFReport records={safeRecords} />;
                  case 'monthly-report': return <MonthlyReport records={safeRecords} />;
                  case 'alerts': return <AttendanceAlerts records={safeRecords} />;
                  case 'leaderboard': return <Leaderboard records={safeRecords} />;
                  case 'admin': return <AdminDashboard records={safeRecords} />;
                  case 'qr-scanner': return <QRScannerPage />;
                  case 'parent-alerts': return <ParentAlerts alerts={parentAlerts} />;
                  default: return <Attendance onSave={fetchAttendanceRecords} {...commonProps} />;
                }
              })()
            )
          } />
          {/* Fallback */}
          <Route path="*" element={<Attendance onSave={fetchAttendanceRecords} {...commonProps} />} />
        </Routes>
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
