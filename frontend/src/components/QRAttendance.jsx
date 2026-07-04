import React, { useState, useEffect, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { v4 as uuidv4 } from 'uuid';
import './QRAttendance.css';

const QRAttendance = ({ department, section, subject, onClose }) => {
  const [sessionId, setSessionId] = useState('');
  const [token, setToken] = useState('');
  const [refreshIn, setRefreshIn] = useState(4);
  const [totalPresent, setTotalPresent] = useState(0);
  const [scannedList, setScannedList] = useState([]);
  const [sessionCreated, setSessionCreated] = useState(false);
  const [serverIp, setServerIp] = useState(window.location.hostname);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const REFRESH_INTERVAL = 4;

  // Initialize Session and Discover IP
  useEffect(() => {
    const initSession = async () => {
      try {
        // 1. Discover actual server IP from backend
        const ipRes = await fetch(`http://${window.location.hostname}:5000/ip`);
        const ipData = await ipRes.json();
        if (ipData.ip && ipData.ip !== '127.0.0.1') {
          setServerIp(ipData.ip);
        }

        // 2. Create session on backend
        const payload = {
          department,
          section,
          subject,
          date: new Date().toISOString().split('T')[0]
        };
        
        const sessionRes = await fetch(`http://${window.location.hostname}:5000/sessions/start`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        const sessionData = await sessionRes.json();
        if (sessionData.sessionId) {
          setSessionId(sessionData.sessionId);
          setSessionCreated(true);
        }
      } catch (err) {
        console.error("Error initializing session:", err);
      }
    };
    initSession();
  }, [department, section, subject]);


  // Fetch rotating token every 4 s
  const fetchToken = useCallback(async () => {
    if (!sessionCreated || !sessionId) return;
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/session/${sessionId}/token`);
      const data = await res.json();
      if (data.token) setToken(data.token);
    } catch (err) {
      console.error("Token fetch error:", err);
    }
  }, [sessionId, sessionCreated]);

  // Fetch live scan count every 2 s
  const fetchScans = useCallback(async () => {
    if (!sessionCreated || !sessionId) return;
    try {
      const res = await fetch(`http://${window.location.hostname}:5000/session/${sessionId}/scans`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setTotalPresent(data.length);
        setScannedList(data);
      }
    } catch (err) {
      console.error("Scans fetch error:", err);
    }
  }, [sessionId, sessionCreated]);

  // Token refresh every 4 s with countdown
  useEffect(() => {
    if (!sessionCreated) return;
    fetchToken();
    const interval = setInterval(() => {
      setRefreshIn(prev => {
        if (prev <= 1) { fetchToken(); return REFRESH_INTERVAL; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionCreated, fetchToken]);

  // Scan count refresh every 2 s (independent of token)
  useEffect(() => {
    if (!sessionCreated) return;
    fetchScans();
    const interval = setInterval(fetchScans, 2000);
    return () => clearInterval(interval);
  }, [sessionCreated, fetchScans]);

  const handleSaveAttendance = async () => {
    if (saving || scannedList.length === 0) return;
    setSaving(true);
    setSaveMessage('');
    try {
      const studentsRes = await fetch(`http://${window.location.hostname}:5000/students?department=${department}&section=${section}`);
      const allStudents = await studentsRes.json();

      const scannedIds = new Set(scannedList.map(s => s.studentId));
      const date = new Date().toISOString().split('T')[0];

      const students = allStudents.map(stu => ({
        id: stu.enrollmentNumber,
        name: stu.name,
        enrollmentNumber: stu.enrollmentNumber,
        status: scannedIds.has(stu.enrollmentNumber) ? 'Present' : 'Absent',
        odReason: ''
      }));

      const payload = { department, section, subject, date, students };

      const res = await fetch(`http://${window.location.hostname}:5000/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSaveMessage('Attendance saved successfully!');
        downloadExcel(payload);
        setTimeout(() => setSaveMessage(''), 4000);
      } else {
        setSaveMessage('Error saving attendance. Try again.');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (err) {
      console.error('Save error:', err);
      setSaveMessage('Network error. Please try again.');
      setTimeout(() => setSaveMessage(''), 3000);
    }
    setSaving(false);
  };

  const downloadExcel = (payload) => {
    const headers = ['S.No', 'Student Name', 'Enrollment Number', 'Status'];
    const rows = payload.students.map((s, i) => [i + 1, s.name, s.enrollmentNumber, s.status]);
    const csvContent = [
      [`Department: ${payload.department}`, `Section: ${payload.section}`, `Subject: ${payload.subject}`, `Date: ${payload.date}`].join(','),
      '',
      headers.join(','),
      ...rows.map(r => r.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr_attendance_${payload.department}_${payload.section}_${payload.date}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Circular progress math
  const radius = 150;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Use a slight adjustment for the 4s interval to keep it smooth
  const strokeDashoffset = circumference - (refreshIn / REFRESH_INTERVAL) * circumference;

  return (
    <div className="qr-attendance-modal">
      <div className="qr-container glassmorphism">
        <button className="close-button" onClick={onClose}>&times;</button>

        <div className="qr-layout">
          {/* Left Side: QR & Circular Timer */}
          <div className="qr-main">
            <div className="qr-header">
              <h2>{subject}</h2>
              <p>{department} - Section {section}</p>
              <div className="ip-badge">Network Access: {serverIp}:3000</div>
            </div>

            <div className="qr-timer-container">
              {/* Circular Animated Rings */}
              <svg height={radius * 2} width={radius * 2} className="timer-svg">
                <circle
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth={stroke}
                  fill="transparent"
                  r={normalizedRadius}
                  cx={radius}
                  cy={radius}
                />
                <circle
                  stroke="#4facfe"
                  strokeWidth={stroke}
                  strokeDasharray={circumference + ' ' + circumference}
                  style={{ 
                    strokeDashoffset, 
                    transition: refreshIn === REFRESH_INTERVAL ? 'none' : 'stroke-dashoffset 1s linear' 
                  }}
                  strokeLinecap="round"
                  fill="transparent"
                  r={normalizedRadius}
                  cx={radius}
                  cy={radius}
                />
              </svg>

              <div className="qr-code-wrapper" style={{ backgroundColor: '#ffffff' }}>
                {token ? (
                  <div className="qr-animate-in">
                    <QRCodeSVG
                      value={`http://${serverIp}:3000/scan?t=${token}`}
                      size={200}
                      level="H"
                      includeMargin={false}
                      bgColor="#ffffff"
                      fgColor="#000000"
                      className="qr-svg highlight"
                    />
                  </div>
                ) : (
                  <div className="qr-placeholder">
                    {sessionCreated ? (
                      <div className="qr-loading-state">
                        <div className="loader"></div>
                        <p style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '10px' }}>Generating Token...</p>
                      </div>
                    ) : (
                      <div className="qr-error-state">
                        <p style={{ color: '#ef4444', fontSize: '0.9rem', fontWeight: 'bold' }}>Session Initializing...</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              
              <div className="timer-text">
                <span className="seconds">{refreshIn}</span>
                <span className="label">SEC</span>
              </div>
            </div>

            <div className="qr-footer">
              <p className="security-alert">ULTRA FAST ROTATION ACTIVE (4s)</p>
              <p>Ensures zero-proxy tolerance</p>
            </div>
          </div>

          {/* Right Side: Live Stats */}
          <div className="qr-stats">
            <div className="stats-header">
              <h3>Live Attendance</h3>
              <div className="pulse-dot"></div>
            </div>

            <div className="stats-count">
              <span className="count-number">{totalPresent}</span>
              <span className="count-label">Students Recorded</span>
            </div>

            <div className="recent-scans">
              <h4>Recent Check-ins</h4>
              <div className="scan-list">
                {scannedList.length > 0 ? (
                  scannedList.slice(-6).reverse().map((record, i) => (
                    <div key={i} className="scan-item slide-in">
                      <span className="scan-id">{record.studentId}</span>
                      <span className="scan-time">
                        {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="no-data">Waiting for scans...</p>
                )}
              </div>
            </div>

            <div className="qr-save-section">
              <button
                className="qr-save-btn"
                onClick={handleSaveAttendance}
                disabled={saving || scannedList.length === 0}
              >
                {saving ? 'Saving...' : 'Save Attendance + Download Excel'}
              </button>
              {saveMessage && (
                <p className={`qr-save-msg ${saveMessage.includes('success') ? 'success' : 'error'}`}>
                  {saveMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRAttendance;
