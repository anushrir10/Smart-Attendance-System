import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { v4 as uuidv4 } from 'uuid';
import './QRAttendance.css';

const QRAttendance = ({ department, section, subject, onClose }) => {
  const [sessionId] = useState(uuidv4().slice(0, 8));
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [isExpired, setIsExpired] = useState(false);
  const [scannedStudents, setScannedStudents] = useState([]);
  const [localIp, setLocalIp] = useState('');
  const [sessionCreated, setSessionCreated] = useState(false);
  const qrRef = useRef();

  // Fetch Local IP and Create Session
  useEffect(() => {
    const initSession = async () => {
      try {
        // Fetch local IP
        const ipRes = await fetch('http://localhost:5000/ip');
        const ipData = await ipRes.json();
        setLocalIp(ipData.ip);

        // Create session
        const payload = {
          sessionId,
          department,
          section,
          subject,
          date: new Date().toISOString().split('T')[0]
        };
        await fetch('http://localhost:5000/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        setSessionCreated(true);
      } catch (err) {
        console.error("Error initializing session:", err);
      }
    };
    initSession();
  }, [sessionId, department, section, subject]);

  const port = window.location.port || '3000';
  const displayIp = localIp || window.location.hostname;
  const qrUrl = `http://${displayIp}:${port}/scan?sessionId=${sessionId}`;

  // Timer countdown
  useEffect(() => {
    if (timeRemaining <= 0) {
      setIsExpired(true);
      return;
    }

    const timer = setTimeout(() => {
      setTimeRemaining(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeRemaining]);

  const downloadQR = () => {
    const element = qrRef.current.querySelector('canvas');
    const link = document.createElement('a');
    link.href = element.toDataURL('image/png');
    link.download = `attendance_${sessionId}_${new Date().getTime()}.png`;
    link.click();
  };

  return (
    <div className="qr-attendance-modal">
      <div className="qr-container">
        <button className="close-button" onClick={onClose}>&times;</button>

        <div className="qr-header">
          <h2>Generate QR Attendance</h2>
          <p className="qr-info">
            {department} - {section} | {subject}
          </p>
        </div>

        <div className="qr-content">
          <div className="qr-code-wrapper" ref={qrRef}>
            {sessionCreated ? (
              <QRCodeSVG
                value={qrUrl}
                size={250}
                level="H"
                includeMargin={true}
                bgColor="#ffffff"
                fgColor="#1f2937"
              />
            ) : (
              <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p>Initializing Session...</p>
              </div>
            )}
          </div>

          <div className={`qr-timer ${timeRemaining <= 10 ? 'warning' : ''}`}>
            <div className="timer-value">{timeRemaining}s</div>
            <div className="timer-label">
              {isExpired ? 'EXPIRED' : 'Time Remaining'}
            </div>
          </div>

          {isExpired && (
            <div className="expiry-message">
              <p>⚠️ QR Code has expired. Generate a new one.</p>
            </div>
          )}

          <div className="qr-actions">
            <button
              className="glass-button primary"
              onClick={downloadQR}
              disabled={isExpired}
            >
              📥 Download QR
            </button>
            <button
              className="glass-button secondary"
              onClick={onClose}
            >
              Close
            </button>
          </div>

          <div className="qr-details">
            <div className="detail-item">
              <span className="detail-label">Session ID:</span>
              <span className="detail-value">{sessionId}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Date:</span>
              <span className="detail-value">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Time:</span>
              <span className="detail-value">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        <div className="qr-instructions">
          <h4>Instructions for Students:</h4>
          <ul>
            <li>Open camera on your phone</li>
            <li>Scan the QR code displayed on screen</li>
            <li>Follow the link to mark attendance</li>
            <li>Complete before code expires</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default QRAttendance;
