import React, { useState, useRef } from 'react';
import './QRScanner.css';

const QRScanner = ({ onClose }) => {
  const [scannedData, setScannedData] = useState(null);
  const [manualInput, setManualInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Parse QR data from scanned content
  const parseQRData = (qrContent) => {
    try {
      // QR data format: sessionId|department|section|subject|date|timestamp
      const parts = qrContent.split('|');
      if (parts.length >= 6) {
        return {
          sessionId: parts[0],
          department: parts[1],
          section: parts[2],
          subject: parts[3],
          date: parts[4],
          timestamp: parts[5]
        };
      }
      return null;
    } catch (err) {
      console.error('Error parsing QR data:', err);
      return null;
    }
  };

  // Simulate QR code scanning with manual input
  const handleScanSubmit = async (e) => {
    e.preventDefault();
    if (!manualInput.trim()) {
      setScanResult({ success: false, message: 'Please enter or scan a QR code' });
      return;
    }

    const qrData = parseQRData(manualInput);
    if (!qrData) {
      setScanResult({ success: false, message: 'Invalid QR code format' });
      return;
    }

    setLoading(true);
    try {
      // Send to backend to mark attendance
      const response = await fetch('http://localhost:5000/mark-attendance-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: qrData.sessionId,
          department: qrData.department,
          section: qrData.section,
          subject: qrData.subject,
          date: qrData.date,
          studentId: 'STUDENT_' + Date.now(), // In real app, get from auth
          studentName: 'Student', // In real app, get from auth
        })
      });

      if (response.ok) {
        const result = await response.json();
        setScanResult({
          success: true,
          message: `✓ Attendance marked for ${qrData.subject}`,
          details: qrData
        });
        setManualInput('');
        setTimeout(() => setScanResult(null), 3000);
      } else {
        setScanResult({ success: false, message: 'Failed to mark attendance. Session may have expired.' });
      }
    } catch (err) {
      console.error('Error marking attendance:', err);
      setScanResult({ success: false, message: 'Error: ' + err.message });
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setScanResult({ success: false, message: 'Camera access denied. Use manual input instead.' });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  return (
    <div className="qr-scanner-modal">
      <div className="qr-scanner-container">
        <button className="close-button" onClick={() => {
          stopCamera();
          onClose();
        }}>
          ✕
        </button>

        <div className="scanner-header">
          <h2>📱 QR Code Scanner</h2>
          <p>Scan your attendance QR code or enter manually</p>
        </div>

        {/* Camera Preview */}
        {cameraActive && (
          <div className="camera-container">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="camera-preview"
            />
            <div className="scanner-overlay">
              <div className="scan-box"></div>
              <p className="scan-text">Align QR code within the box</p>
            </div>
          </div>
        )}

        {/* Manual Input */}
        <form onSubmit={handleScanSubmit} className="scanner-form">
          <div className="form-group">
            <label htmlFor="qr-input">QR Code Data</label>
            <input
              id="qr-input"
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Paste QR code content or enter session ID..."
              className="qr-input"
              autoFocus
            />
            <small className="input-hint">
              Format: sessionId|department|section|subject|date|timestamp
            </small>
          </div>

          <div className="button-group">
            <button 
              type="button" 
              className="secondary-button"
              onClick={() => cameraActive ? stopCamera() : startCamera()}
            >
              {cameraActive ? '📷 Stop Camera' : '📷 Start Camera'}
            </button>
            <button 
              type="submit" 
              className="primary-button"
              disabled={loading}
            >
              {loading ? '⏳ Processing...' : '✓ Mark Attendance'}
            </button>
          </div>
        </form>

        {/* Scan Result */}
        {scanResult && (
          <div className={`scan-result ${scanResult.success ? 'success' : 'error'}`}>
            <div className="result-icon">
              {scanResult.success ? '✓' : '✕'}
            </div>
            <p className="result-message">{scanResult.message}</p>
            {scanResult.details && (
              <div className="result-details">
                <p><strong>Session:</strong> {scanResult.details.sessionId}</p>
                <p><strong>Subject:</strong> {scanResult.details.subject}</p>
                <p><strong>Department:</strong> {scanResult.details.department} - {scanResult.details.section}</p>
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="scanner-instructions">
          <h3>How to use:</h3>
          <ol>
            <li>Click "Start Camera" to enable QR code scanning (mobile)</li>
            <li>Or paste the QR code data in the input field</li>
            <li>Click "Mark Attendance" to confirm</li>
            <li>You'll receive confirmation of attendance marking</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
