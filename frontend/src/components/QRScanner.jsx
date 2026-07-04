import React, { useState, useRef, useEffect } from 'react';
import jsQR from 'jsqr';
import { saveOffline } from '../services/offlineService';
import './QRScanner.css';

const getFingerprint = () => {
  const { userAgent, platform, language } = navigator;
  return btoa(`${userAgent}-${platform}-${language}`);
};

const getLocation = () => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(null),
      { timeout: 5000 }
    );
  });
};

const QRScanner = ({ onClose }) => {
  const [step, setStep] = useState('enter-id'); // 'enter-id' | 'scanning' | 'result'
  const [studentId, setStudentId] = useState(localStorage.getItem('studentId') || '');
  const [idInput, setIdInput] = useState(localStorage.getItem('studentId') || '');
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    const handleStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const handleStartScan = () => {
    if (!idInput.trim()) return;
    const id = idInput.trim();
    localStorage.setItem('studentId', id);
    setStudentId(id);
    setStep('scanning');
  };

  const handleQRDetected = async (qrContent) => {
    if (loading || scanResult?.success) return;

    setLoading(true);
    stopCamera();

    const deviceId = getFingerprint();
    const location = await getLocation();

    const payload = {
      sessionId: 'auto',
      token: qrContent,
      studentId,
      deviceId,
      location,
      timestamp: new Date().toISOString()
    };

    try {
      const response = await fetch(`http://${window.location.hostname}:5000/attendance/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        setScanResult({ success: true, message: 'Attendance recorded successfully!', type: 'online' });
      } else {
        setScanResult({ success: false, message: data.error || 'Failed to record attendance' });
      }
    } catch (err) {
      console.warn('Network error, saving offline...', err);
      await saveOffline(payload);
      setScanResult({ success: true, message: 'Saved offline. It will sync automatically.', type: 'offline' });
    } finally {
      setLoading(false);
      setStep('result');
    }
  };

  const tick = () => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code) {
        handleQRDetected(code.data);
        return;
      }
    }
    requestRef.current = requestAnimationFrame(tick);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        requestRef.current = requestAnimationFrame(tick);
      }
    } catch (err) {
      setScanResult({ success: false, message: 'Camera access denied. Please allow camera access.' });
      setStep('result');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  useEffect(() => {
    if (step === 'scanning') {
      startCamera();
    }
    return () => {
      if (step === 'scanning') stopCamera();
    };
  }, [step]);

  return (
    <div className="qr-scanner-modal">
      <div className="qr-scanner-container">
        <button className="close-button" onClick={() => { stopCamera(); onClose(); }}>✕</button>

        {step === 'enter-id' && (
          <div className="student-id-step">
            <div className="scanner-header">
              <h2>Smart Scanner</h2>
              <p>Enter your enrollment number to begin</p>
            </div>
            <div className="student-id-form">
              <label className="id-label">Enrollment Number / Roll No.</label>
              <input
                type="text"
                className="glass-input id-input"
                placeholder="e.g. 2021CSE001"
                value={idInput}
                onChange={(e) => setIdInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStartScan()}
                autoFocus
              />
              <button
                type="button"
                className="scan-start-button"
                onClick={handleStartScan}
                disabled={!idInput.trim()}
              >
                Open Scanner
              </button>
            </div>
            <p className="id-note">
              {isOffline ? 'Offline Mode — attendance will sync when connected' : 'Make sure you are inside the classroom'}
            </p>
          </div>
        )}

        {step === 'scanning' && (
          <>
            <div className="scanner-header">
              <h2>Smart Scanner</h2>
              <p>
                <strong>{studentId}</strong> &nbsp;|&nbsp;
                {isOffline ? 'Offline Mode Active' : 'Scanning...'}
              </p>
            </div>
            <div className="camera-container">
              <video ref={videoRef} autoPlay playsInline className="camera-preview" />
              <canvas ref={canvasRef} style={{ display: 'none' }} />
              <div className="scanner-overlay">
                <div className={`scan-box ${loading ? 'scanning' : ''}`}></div>
                <p className="scan-text">
                  {loading ? 'Processing...' : 'Align QR code within the box'}
                </p>
              </div>
            </div>
          </>
        )}

        {step === 'result' && scanResult && (
          <div className={`scan-result ${scanResult.success ? 'success' : 'error'} ${scanResult.type || ''}`}>
            <div className="result-icon">
              {scanResult.success ? '✓' : '✕'}
            </div>
            <p className="result-message">{scanResult.message}</p>
            {scanResult.success ? (
              <button type="button" className="done-button" onClick={onClose}>Done</button>
            ) : (
              <button type="button" className="done-button" onClick={() => { setScanResult(null); setStep('scanning'); startCamera(); }}>
                Try Again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScanner;
